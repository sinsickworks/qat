import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { verdict, who } from '../lib/who.mjs';

const NO = 'The user doesn\'t want to proceed with this tool use. The tool use was rejected (eg. if it was a file edit, the new_string was NOT written to the file).';
const time = (second) => new Date(Date.UTC(2026, 11, 24, 1, 0, second)).toISOString();
const call = (second, id, name, input = {}) => ({ type: 'assistant', timestamp: time(second), message: { role: 'assistant', content: [{ type: 'tool_use', id, name, input }] } });
const refused = (second, id, text = NO) => ({ type: 'user', timestamp: time(second), toolUseResult: 'User rejected tool use', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, is_error: true, content: text }] } });
const pressed = (second) => ({ type: 'user', timestamp: time(second), message: { role: 'user', content: [{ type: 'text', text: '[Request interrupted by user for tool use]' }] } });
const launched = (second, result) => ({ type: 'user', timestamp: time(second), toolUseResult: { status: 'async_launched', ...result }, message: { role: 'user', content: [] } });

/** Writes a folder of logs as Claude Code lays them out, and reads it. */
function read(files) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'qat-logs-'));
  for (const [name, lines] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(folder, name)), { recursive: true });
    fs.writeFileSync(path.join(folder, name), `${lines.map((line) => (typeof line === 'string' ? line : JSON.stringify(line))).join('\n')}\n`);
  }
  process.env.QAT_HOME = path.join(folder, 'none');
  const result = who(folder);
  fs.rmSync(folder, { recursive: true });
  return result;
}
const by = ({ refused: all }) => all.map((one) => one.by);

test('an agent stopped its helper, by the name of the helper', () => {
  const result = read({
    'shop/lead.jsonl': [call(20, 's', 'TaskStop', { task_id: 'a1' })],
    'shop/lead/subagents/agent-a1.jsonl': [call(5, 't', 'Bash'), refused(20, 't')],
  });
  assert.deepEqual(result.refused, [{ at: time(20), tool: 'Bash', by: 'an agent', log: path.join('shop', 'lead', 'subagents', 'agent-a1.jsonl') }]);
  assert.equal(verdict(result), 'It was not you. An agent stopped its helper, and the log says it was you.');
});

test('an agent stopped a team, by the number the program gave it', () => {
  const lead = [launched(1, { taskId: 'w9', runId: 'wf_1' }), call(50, 's', 'TaskStop', { task_id: 'w9' })];
  const helper = (id) => [call(5, id, 'Bash'), refused(20, id)];
  const result = read({
    'shop/lead.jsonl': lead,
    'shop/lead/subagents/workflows/wf_1/agent-a1.jsonl': helper('x'),
    'shop/lead/subagents/workflows/wf_1/agent-a2.jsonl': helper('y'),
    'shop/lead/subagents/workflows/wf_2/agent-a3.jsonl': helper('z'),
  });
  assert.deepEqual(by(result), ['an agent', 'an agent', null], 'the other team was not stopped by this');
  assert.equal(verdict(result), '2 of them were not you. An agent stopped its helper, and the log says it was you.');
});

test('the words name the stop, the mark beside them still says the user', () => {
  const words = '[Tool call not completed: your task was stopped. The call may have run in part or in full.]';
  const helper = [call(5, 't', 'Bash'), refused(20, 't', words)];
  assert.deepEqual(by(read({ 'shop/lead.jsonl': [call(20, 's', 'TaskStop', { task_id: 'a1' })], 'shop/lead/subagents/agent-a1.jsonl': helper })), ['an agent']);
});

test('a person pressed escape: the log says so, and that is all it says', () => {
  const result = read({ 'shop/lead.jsonl': [call(5, 't', 'Bash'), refused(20, 't'), pressed(20)] });
  assert.deepEqual(by(result), ['a person, says the log']);
  assert.equal(verdict(result), 'Whether it was you, the log cannot prove.');
});

test('a stop at another time or for somebody else proves nothing', () => {
  const helper = [call(5, 't', 'Bash'), refused(20, 't')];
  const name = 'shop/lead/subagents/agent-a1.jsonl';
  assert.deepEqual(by(read({ 'shop/lead.jsonl': [call(200, 's', 'TaskStop', { task_id: 'a1' })], [name]: helper })), [null]);
  assert.deepEqual(by(read({ 'shop/lead.jsonl': [call(20, 's', 'TaskStop', { task_id: 'b2' })], [name]: helper })), [null]);
  assert.deepEqual(by(read({ 'shop/lead.jsonl': [call(1, 's', 'TaskStop', { task_id: 'a1' })], [name]: helper })), [null]);
});

test('somebody who only quotes the words did not refuse', () => {
  const quoted = { type: 'user', timestamp: time(9), message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't', content: `A log: ${NO}` }] } };
  const failed = { ...refused(9, 't', `grep: ${NO}`), toolUseResult: `Error: grep: ${NO}` };
  const result = read({ 'shop/lead.jsonl': [call(5, 't', 'Bash'), quoted, failed, '{"half a line: want to proceed'] });
  assert.equal(result.refused.length, 0);
  assert.equal(verdict(result), 'No refusal in your logs. So nothing was put in your mouth.');
});

test('a log of many megabytes, with lines longer than a piece', () => {
  const filler = { type: 'user', timestamp: time(1), message: { role: 'user', content: [{ type: 'text', text: 'x'.repeat(9_000_000) }] } };
  const result = read({
    'shop/lead.jsonl': [filler, call(20, 's', 'TaskStop', { task_id: 'a1' }), filler],
    'shop/lead/subagents/agent-a1.jsonl': [filler, call(5, 't', 'Bash'), filler, refused(20, 't'), filler],
  });
  assert.deepEqual(result.refused, [{ at: time(20), tool: 'Bash', by: 'an agent', log: path.join('shop', 'lead', 'subagents', 'agent-a1.jsonl') }]);
});

test('a line without a time is counted and not guessed', () => {
  const { timestamp, ...entry } = refused(20, 't');
  assert.deepEqual(read({ 'shop/lead.jsonl': [entry] }).refused, [{ at: null, tool: null, by: null, log: path.join('shop', 'lead.jsonl') }]);
});

test('a session that was taken up again repeats its lines: the call counts once', () => {
  const lines = [call(5, 't', 'Bash'), refused(20, 't'), pressed(20)];
  assert.deepEqual(by(read({ 'shop/first.jsonl': lines, 'shop/second.jsonl': lines })), ['a person, says the log']);
});
