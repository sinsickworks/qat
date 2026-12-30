// How often does your log say that you refused? And was it you?
//
//   npx qat-proof who
//
// Claude Code writes the same words when a person refuses a call and when one
// agent stops another: "The user doesn't want to proceed with this tool use."
// Newer versions tell the stopped agent the truth for some tools, but the mark
// on the same line still says "User rejected tool use". The log of the stopped
// agent does not show the difference. The log beside it often does: the leading
// agent called TaskStop at that moment, with the number of this helper or of
// its team. This reads both and counts. It only reads, it sends nothing, and
// where neither log helps it says that nobody can tell.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { me } from './ask.mjs';
import { qatHome } from './keys.mjs';
import { verify } from './session.mjs';
import { inks, wrap } from './show.mjs';

const REFUSED = 'The user doesn\'t want to proceed with this tool use';
const MARK = 'User rejected tool use';
const INTERRUPTED = '[Request interrupted by user';
/** A stop that is given inside a script is written down when the script ends. */
const BEFORE = 15_000;
const AFTER = 120_000;

export const logFolder = () => path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'projects');

function* logs(folder) {
  let entries;
  try {
    entries = fs.readdirSync(folder, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const name = path.join(folder, entry.name);
    if (entry.isDirectory()) yield* logs(name);
    else if (entry.isFile() && entry.name.endsWith('.jsonl')) yield name;
  }
}

const parts = (content) => (Array.isArray(content) ? content : [{ type: 'text', text: String(content ?? '') }]);
const words = (content) => parts(content).map((part) => part.text ?? '').join('');

const NEEDLES = ['want to proceed with this tool use', `"${MARK}"`, '"TaskStop"', 'async_launched', INTERRUPTED].map((text) => Buffer.from(text));
const PIECE = 8 * 1024 * 1024;

/**
 * The lines of a file that hold one of the needles. Logs grow to gigabytes, and
 * almost no line matters, so nothing else is ever turned into text.
 */
function* linesWith(file, needles) {
  const handle = fs.openSync(file, 'r');
  try {
    let rest = Buffer.alloc(0);
    for (let last = false; !last; ) {
      const piece = Buffer.allocUnsafe(rest.length + PIECE);
      rest.copy(piece);
      const got = fs.readSync(handle, piece, rest.length, PIECE, null);
      last = got === 0;
      const text = piece.subarray(0, rest.length + got);
      const end = last ? text.length : text.lastIndexOf(10) + 1;
      const whole = text.subarray(0, end);
      const starts = new Set();
      for (const needle of needles) {
        for (let at = whole.indexOf(needle); at !== -1; ) {
          starts.add(whole.lastIndexOf(10, at) + 1);
          const next = whole.indexOf(10, at);
          at = next === -1 ? -1 : whole.indexOf(needle, next);
        }
      }
      for (const start of [...starts].sort((x, y) => x - y)) {
        const next = whole.indexOf(10, start);
        yield whole.toString('utf8', start, next === -1 ? whole.length : next);
      }
      rest = Buffer.from(text.subarray(end));
    }
  } finally {
    fs.closeSync(handle);
  }
}

/** Everything that matters in one log. */
function read(file, found) {
  const inside = file.split(path.sep);
  const helper = inside.includes('subagents');
  const lead = helper ? `${inside.slice(0, inside.indexOf('subagents')).join(path.sep)}.jsonl` : file;
  const names = helper ? [path.basename(file, '.jsonl').replace(/^agent-/, ''), path.basename(path.dirname(file))] : [];
  const refused = [];
  for (const line of linesWith(file, NEEDLES)) {
    const entry = parsed(line);
    if (!entry) continue;
    const at = Date.parse(entry.timestamp);
    const { taskId, runId, agentId, status } = entry.toolUseResult ?? {};
    if (status === 'async_launched' && taskId) found.runs.push({ at, task: taskId, names: [runId, agentId].filter(Boolean) });
    for (const part of parts(entry.message?.content)) {
      if (part.type === 'tool_use' && part.name === 'TaskStop' && part.input?.task_id) found.stops.push({ at, task: String(part.input.task_id) });
      else if (part.type === 'tool_result' && part.is_error && (entry.toolUseResult === MARK || words(part.content).startsWith(REFUSED))) refused.push({ at, call: part.tool_use_id, tool: null, file, lead, helper, names });
      else if (part.type === 'text' && entry.type === 'user' && part.text?.startsWith(INTERRUPTED)) found.interrupted.push({ at, file });
    }
  }
  if (!refused.length) return;
  // What was refused stands in another line. It is looked up only for the few files where something was.
  for (const line of linesWith(file, refused.map(({ call }) => Buffer.from(`"id":"${call}"`)))) {
    for (const part of parts(parsed(line)?.message?.content)) {
      for (const one of refused) if (part.type === 'tool_use' && part.id === one.call) one.tool = part.name;
    }
  }
  found.refused.push(...refused);
}

/** A line that is still being written is no JSON yet. */
function parsed(line) {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
}

/**
 * @returns {{files: number, refused: Array<{at: string | null, tool: string | null, by: 'an agent' | 'a person, says the log' | null, log: string}>, signed: number, asked: number}}
 *   `by` is null when nobody can tell
 */
export function who(folder = logFolder(), step = () => {}) {
  const found = { refused: [], stops: [], runs: [], interrupted: [] };
  let files = 0;
  for (const file of logs(folder)) {
    step(++files);
    read(file, found);
  }
  const near = (one, at) => one.at >= at - BEFORE && one.at <= at + AFTER;
  // A session that is taken up again or forked copies its old lines. The same call counts once.
  const calls = new Map();
  for (const one of found.refused) if (!calls.has(one.call) || Number.isNaN(calls.get(one.call).at)) calls.set(one.call, one);
  const refused = [...calls.values()].map(({ at, tool, file, lead, helper, names }) => {
    // A run that goes on after a pause gets a new number: the last one before the refusal counts.
    const called = found.runs.filter((run) => run.at <= at && run.names.some((name) => names.includes(name))).map((run) => run.task);
    const stopped = helper && found.stops.some((stop) => near(stop, at) && (names.includes(stop.task) || called.includes(stop.task)));
    const pressed = found.interrupted.some((one) => (one.file === file || one.file === lead) && Math.abs(one.at - at) <= 5000);
    return { at: Number.isNaN(at) ? null : new Date(at).toISOString(), tool, by: stopped ? 'an agent' : pressed ? 'a person, says the log' : null, log: path.relative(folder, file) };
  });
  return { files, refused: refused.sort((a, b) => String(a.at).localeCompare(String(b.at))), ...answers() };
}

/** Answers in the QAT records of this computer: how many there are, and how many this person signed. */
function answers() {
  const folder = path.join(qatHome(), 'said', 'records');
  const person = me();
  let asked = 0;
  let signed = 0;
  for (const name of fs.existsSync(folder) ? fs.readdirSync(folder) : []) {
    if (!name.endsWith('.qat-proof')) continue;
    const text = fs.readFileSync(path.join(folder, name), 'utf8');
    if (!text.includes('"question"')) continue;
    const { ok, decisions } = verify(text, undefined, person ? [person] : []);
    if (!ok) continue;
    asked += decisions.length;
    signed += decisions.filter(({ by }) => by).length;
  }
  return { asked, signed };
}

const times = (count) => (count === 1 ? 'time' : 'times');

/** One sentence. It never says "you" about something that only a log says. */
export function verdict({ refused }) {
  const agents = refused.filter(({ by }) => by === 'an agent').length;
  if (!refused.length) return 'No refusal in your logs. So nothing was put in your mouth.';
  if (!agents) return 'Whether it was you, the log cannot prove.';
  if (agents === refused.length) return agents === 1 ? 'It was not you. An agent stopped its helper, and the log says it was you.' : 'None of them was you. An agent stopped its helper, and the log says it was you.';
  return `${agents} of them ${agents === 1 ? 'was' : 'were'} not you. An agent stopped its helper, and the log says it was you.`;
}

export function whoSaidNo({ json, list, folder }, out = process.stdout) {
  // Many logs take a while. The number shows that it is working, and is wiped away.
  const live = !json && process.stderr.isTTY;
  const result = who(folder, live ? (count) => count % 50 || process.stderr.write(`\r  reading ${count} logs `) : undefined);
  if (live) process.stderr.write('\r\u001b[K');
  if (json) {
    out.write(`${JSON.stringify(result, null, 2)}\n`);
    return 0;
  }
  const ink = inks(out);
  const count = result.refused.length;
  const wide = Math.max(String(count).length, 1);
  const say = (number, text) => out.write(`  ${ink.bright(String(number).padStart(wide))}  ${text}\n`);
  out.write('\n');
  say(count, `${times(count)} your logs say that you refused.`);
  say(0, 'of them carry a signature.');
  out.write(`\n  ${ink.ember(wrap(verdict(result), '  '))}\n`);
  if (result.asked) out.write(`  ${wrap(`Asked by QAT: ${result.asked}, signed by you: ${result.signed}.`, '  ')}\n`);
  if (list) {
    out.write('\n');
    for (const { at, tool, by } of result.refused) out.write(`  ${ink.quiet((at ?? 'no time'.padEnd(16)).slice(0, 16).replace('T', ' '))}  ${(tool ?? '?').padEnd(12)}  ${by ?? 'nobody can tell'}\n`);
  }
  out.write(`\n  ${ink.quiet(`${result.files} ${result.files === 1 ? 'log' : 'logs'} of Claude Code read. Nothing was sent.${count && !list ? ' Each one: --list' : ''}`)}\n`);
  if (count) out.write(`  ${ink.quiet('From now on with your finger: npx qat-proof init claude --sign')}\n`);
  out.write('\n');
  return 0;
}
