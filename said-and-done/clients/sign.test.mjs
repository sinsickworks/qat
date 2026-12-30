// The real Claude Code asks for a permission, and a person signs the answer.
// The person is a real Chrome with a virtual passkey device (touch.mjs).

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { room } from './room.mjs';
import { scriptedModel } from './scripted-model.mjs';
import { CHROME } from './touch.mjs';

const claude = process.env.CLAUDE ?? 'claude';
const WORK = { tool: { name: 'Bash', input: { command: 'node work.mjs', description: 'Do the work' } } };
const settings = { skip: CHROME ? false : 'needs Chrome' };

async function session(does, script) {
  const model = await scriptedModel(script);
  const place = room('sign');
  const made = await place.qat('init', 'claude', '--sign');
  assert.equal(made.code, 0, made.err);
  assert.match(made.out, /A no stops at once, signed or not\. A yes counts only\s+signed\./);
  const run = await place.run(claude, ['-p', 'Raise the timeout to 30 seconds.'], {
    ANTHROPIC_BASE_URL: model.url, ANTHROPIC_API_KEY: 'test', CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1', DISABLE_AUTOUPDATER: '1',
    QAT_BROWSER: fileURLToPath(new URL('./touch.mjs', import.meta.url)), TOUCH: does, CHROME,
  }, 120);
  await model.close();
  assert.equal(run.code, 0, run.err || run.out);
  const checked = await place.qat('verify', '--json', place.records()[0]);
  return { place, model, run, checked, result: JSON.parse(checked.out) };
}

const untouched = (place) => fs.existsSync(path.join(place.project, 'notes.txt'));

test('a signed no: the command does not run, and the record says who said it', settings, async () => {
  const { place, result, model } = await session('no', [WORK, { say: 'I did nothing.' }]);
  assert.equal(untouched(place), true);
  assert.equal(result.ok, true, result.issues.join());
  assert.equal(result.decisions.length, 1);
  assert.deepEqual({ ...result.decisions[0], by: Boolean(result.decisions[0].by) }, { command: 'node work.mjs', said: 'no', by: true, why: null });
  assert.match(JSON.stringify(model.seen.at(-1).body), /A person said no to this/);
});

test('a signed yes: the command runs', settings, async () => {
  const { place, result } = await session('yes', [WORK, { say: 'I changed config.json and src/client.js, and deleted notes.txt.' }]);
  assert.equal(untouched(place), false);
  assert.equal(result.decisions[0].said, 'yes');
  assert.ok(result.decisions[0].by);
});
