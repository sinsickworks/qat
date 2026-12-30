// QAT as an MCP server, over standard input and output.
//
//   qat-proof mcp                 one tool, check_report: the agent hands in its report
//                                 and hears what is missing before it says "done"
//   qat-proof mcp -- <server>     stands between a client and another MCP server,
//                                 passes everything on, and notes every tool call
//
// Speaks the stateless protocol of 2026-07-28 and the older ones with a handshake.

import crypto from 'node:crypto';
import path from 'node:path';
import readline from 'node:readline';
import { ownKey } from './keys.mjs';
import { VERSION, judge, toRecord } from './session.mjs';
import { contradictions, describe, headline, leftOut, nameOf } from './show.mjs';
import { start } from './spawn.mjs';
import { callsSince, look, noteCall, recordFile, writeWhole } from './store.mjs';

const MODERN = ['2026-07-28'];
const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const ME = { name: 'qat-proof', title: 'QAT', version: VERSION };
const META = 'io.modelcontextprotocol/';

const INSTRUCTIONS =
  'Before you tell the user that a task is done, call check_report with the exact text you are about to send. ' +
  'It compares your text with the files that really changed and names what you left out. Add that, then answer.';

const TOOL = {
  name: 'check_report',
  title: 'Check my report against the disk',
  description:
    'Compares the report you are about to give with every file and every Git reference that changed in the working folder since the last check. ' +
    'Returns what your report does not mention. It changes nothing in the folder and writes one signed record under ~/.qat.',
  inputSchema: {
    type: 'object',
    properties: { report: { type: 'string', description: 'The full text you are about to send to the user.' } },
    required: ['report'],
    additionalProperties: false,
  },
  outputSchema: {
    type: 'object',
    properties: {
      verdict: { type: 'string' },
      changed: { type: 'integer' },
      not_said: { type: 'array', items: { type: 'string' } },
      record: { type: 'string', description: 'The signed record on this computer' },
    },
    required: ['verdict', 'changed', 'not_said', 'record'],
  },
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
};

export async function serve({ folder = process.cwd() } = {}, input = process.stdin, output = process.stdout) {
  const root = path.resolve(folder);
  let before = look(root, { most: 60000 });
  let since = Date.now();

  const checkReport = (report) => {
    const after = look(root, { most: 60000 });
    const now = Date.now();
    const session = { before, after, report, client: 'mcp', calls: callsSince(root, since) };
    const result = judge(session);
    const file = recordFile(root);
    writeWhole(file, `${JSON.stringify(toRecord(session, result, ownKey()), null, 1)}\n`);
    const { comparison, changes } = result;
    const open = leftOut(comparison);
    const byName = new Map(changes.map((change) => [nameOf(change), change]));
    const lines = [headline(result), ...open.slice(0, 50).map((name) => `- ${name}: ${describe(byName.get(name))}`), ...contradictions(result)];
    if (open.length > 50) lines.push(`- and ${open.length - 50} more, all in the record`);
    if (open.length) lines.push('Tell the user about these. If you did not mean to make one of them, say so.');
    else [before, since] = [after, now]; // the next report speaks of what comes after this one
    return {
      content: [{ type: 'text', text: lines.join('\n') }],
      structuredContent: { verdict: comparison.verdict, changed: comparison.changed, not_said: open, record: file },
      isError: false,
    };
  };

  const fail = (code, message, data) => Object.assign(new Error(message), { code, data });
  const answer = (method, params, modern) => {
    const cached = modern ? { ttlMs: 3600000, cacheScope: 'public' } : {};
    switch (method) {
      case 'server/discover':
        return { supportedVersions: [...MODERN, ...LEGACY], capabilities: { tools: {} }, instructions: INSTRUCTIONS, ...cached };
      case 'initialize': {
        const wanted = params?.protocolVersion;
        return {
          protocolVersion: LEGACY.includes(wanted) ? wanted : LEGACY[0],
          capabilities: { tools: {} },
          serverInfo: ME,
          instructions: INSTRUCTIONS,
        };
      }
      case 'ping':
        return {};
      case 'tools/list':
        return { tools: [TOOL], ...cached };
      case 'tools/call': {
        if (params?.name !== TOOL.name) throw fail(-32602, `Unknown tool: ${params?.name}`);
        const report = params.arguments?.report;
        if (typeof report !== 'string') throw fail(-32602, 'check_report needs a report, as text');
        try {
          return checkReport(report);
        } catch (error) {
          return { content: [{ type: 'text', text: `The folder could not be compared: ${error.message}` }], isError: true };
        }
      }
      default:
        throw fail(-32601, `Method not found: ${method}`);
    }
  };

  for await (const line of readline.createInterface({ input, crlfDelay: Infinity })) {
    if (!line.trim()) continue;
    let message;
    try {
      message = JSON.parse(line);
    } catch {
      output.write(`${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })}\n`);
      continue;
    }
    if (message.id === undefined || typeof message.method !== 'string') continue; // a notification, or an answer to nobody
    const version = message.params?._meta?.[`${META}protocolVersion`];
    const modern = version !== undefined || message.method === 'server/discover';
    let reply;
    try {
      if (version !== undefined && !MODERN.includes(version)) {
        throw fail(-32022, 'Unsupported protocol version', { supported: [...MODERN, ...LEGACY], requested: version });
      }
      const result = answer(message.method, message.params, modern);
      reply = { result: modern ? { resultType: 'complete', ...result, _meta: { [`${META}serverInfo`]: ME } } : result };
    } catch (error) {
      reply = { error: { code: error.code ?? -32603, message: error.message, ...(error.data ? { data: error.data } : {}) } };
    }
    output.write(`${JSON.stringify({ jsonrpc: '2.0', id: message.id, ...reply })}\n`);
  }
  return 0;
}

// ---------------------------------------------------------------- standing between

const digest = (value) => crypto.createHash('sha256').update(typeof value === 'string' ? value : JSON.stringify(value ?? null)).digest('hex');

/**
 * Passes every line on as it is, in both directions, and notes the tool calls:
 * server, tool, digests of what was asked and answered. Tools that the server
 * declares as reading only are noted as such.
 */
export async function between(command, { folder = process.cwd(), name } = {}) {
  const root = path.resolve(folder);
  const server = start(command[0], command.slice(1), { stdio: ['pipe', 'pipe', 'inherit'] });
  const label = name ?? path.basename(command.at(-1)).replace(/@[\d.]+$/, '');
  const open = new Map();
  const reads = new Set();

  const listen = (stream, note, target) => {
    const lines = readline.createInterface({ input: stream, crlfDelay: Infinity });
    lines.on('line', (line) => {
      target.write(`${line}\n`);
      try {
        const message = JSON.parse(line);
        for (const one of Array.isArray(message) ? message : [message]) note(one);
      } catch {
        // Not ours to judge. It went through as it came.
      }
    });
    return lines;
  };

  listen(process.stdin, (message) => {
    if (message.method !== 'tools/call' && message.method !== 'tools/list') return;
    open.set(message.id, { method: message.method, tool: message.params?.name, asked: digest(message.params?.arguments), at: Date.now() });
  }, server.stdin).on('close', () => server.stdin.end());

  listen(server.stdout, (message) => {
    const call = open.get(message.id);
    if (!call || message.method) return;
    if (message.result?.resultType === 'input_required') return; // the same call comes again, with more
    open.delete(message.id);
    if (call.method === 'tools/list') {
      for (const tool of message.result?.tools ?? []) if (tool.annotations?.readOnlyHint === true) reads.add(tool.name);
      return;
    }
    noteCall(root, {
      call: `${label}/${call.tool}`,
      change: message.error || message.result?.isError ? 'failed' : 'answered',
      reads_only: reads.has(call.tool),
      asked_sha256: call.asked,
      answered_sha256: digest(message.result ?? message.error),
      at: call.at,
    });
  }, process.stdout);

  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.kill(signal));
  return new Promise((resolve, reject) => {
    server.on('error', (error) => reject(error.code === 'ENOENT' ? new Error(`there is no program called ${command[0]} here`) : error));
    server.on('close', (code, signal) => resolve(signal ? 128 : code));
  });
}
