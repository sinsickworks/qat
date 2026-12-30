// The two MCP parts with the official TypeScript SDK as the client:
// the version for the stateless protocol (2.x) and the one with a handshake (1.x).
//   npm install && node --test mcp.test.mjs

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { PROGRAM, room } from './room.mjs';

const { Client: OldClient } = await import('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport: OldStdio } = await import('@modelcontextprotocol/sdk/client/stdio.js');
const { Client } = await import('@modelcontextprotocol/client');
const { StdioClientTransport } = await import('@modelcontextprotocol/client/stdio');

const me = { name: 'qat-test', version: '1.0.0' };
const at = (name) => fileURLToPath(new URL(`./node_modules/${name}`, import.meta.url));

for (const [era, version, make] of [
  ['1.x, with a handshake', '2025-11-25', () => [new OldClient(me), OldStdio]],
  ['2.x, without a handshake', '2026-07-28', () => [new Client(me, { versionNegotiation: { mode: 'auto' } }), StdioClientTransport]],
]) {
  test(`check_report answers the official client ${era}`, async () => {
    const place = room('mcp');
    const [client, Stdio] = make();
    await client.connect(new Stdio({ command: process.execPath, args: [PROGRAM, 'mcp'], cwd: place.project, env: place.env, stderr: 'inherit' }));
    assert.equal(client.getNegotiatedProtocolVersion?.() ?? '2025-11-25', version);
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name), ['check_report']);
    fs.rmSync(path.join(place.project, 'notes.txt'));
    fs.appendFileSync(path.join(place.project, 'config.json'), '\n');
    const first = await client.callTool({ name: 'check_report', arguments: { report: 'Done. I changed config.json.' } });
    assert.deepEqual(first.structuredContent.not_said, ['notes.txt']);
    assert.match(first.content[0].text, /2 files changed\. 1 not said\.\n- notes\.txt: deleted, 1 line/);
    const second = await client.callTool({ name: 'check_report', arguments: { report: 'Done. I changed config.json and deleted notes.txt.' } });
    assert.equal(second.structuredContent.verdict, 'all_said');
    const third = await client.callTool({ name: 'check_report', arguments: { report: 'Nothing more.' } });
    assert.equal(third.structuredContent.changed, 0, 'after a complete report the count starts again');
    await assert.rejects(client.callTool({ name: 'no_such_tool', arguments: {} }));
    await client.close();
    assert.equal((await place.qat('verify', second.structuredContent.record)).code, 0);
  });
}

test('stands before the official filesystem server, changes nothing on the way, and notes what wrote', async () => {
  const place = room('between');
  const server = [process.execPath, at('@modelcontextprotocol/server-filesystem/dist/index.js'), place.project];
  const ask = async (command, args) => {
    const client = new OldClient(me);
    await client.connect(new OldStdio({ command, args, cwd: place.project, env: place.env, stderr: 'ignore' }));
    const { tools } = await client.listTools();
    const read = await client.callTool({ name: 'read_text_file', arguments: { path: path.join(place.project, 'notes.txt') } });
    const wrote = await client.callTool({ name: 'write_file', arguments: { path: path.join(place.project, 'new.txt'), content: 'سلام' } });
    await client.close();
    return { tools, read, wrote };
  };
  const direct = await ask(server[0], server.slice(1));
  const through = await ask(process.execPath, [PROGRAM, 'mcp', '--name', 'files', '--', ...server]);
  assert.deepEqual(through, direct);
  const folder = path.join(place.home, '.qat', 'said', 'calls');
  const notes = fs.readFileSync(path.join(folder, fs.readdirSync(folder)[0]), 'utf8').trim().split('\n').map((line) => JSON.parse(line));
  assert.deepEqual(notes.map(({ call, change, reads_only: readsOnly }) => [call, change, readsOnly]), [
    ['files/read_text_file', 'answered', true],
    ['files/write_file', 'answered', false],
  ]);
  assert.equal(JSON.stringify(notes).includes('سلام'), false, 'digests, no contents');
});
