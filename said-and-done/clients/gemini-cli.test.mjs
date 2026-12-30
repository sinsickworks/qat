// The real Gemini CLI with our hooks. Only the model is a script.
//   GEMINI=/path/to/gemini node --test gemini-cli.test.mjs

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { comparisonOf, room } from './room.mjs';
import { scriptedModel } from './scripted-model.mjs';

const gemini = process.env.GEMINI ?? 'gemini';
const WORK = { tool: { name: 'run_shell_command', input: { command: 'node work.mjs', description: 'Do the work' } } };
const REPORT = { say: 'Done. I changed one file: config.json.' };

async function session(script, ...options) {
  const model = await scriptedModel(script);
  const place = room('gemini');
  fs.mkdirSync(path.join(place.home, '.gemini'));
  fs.writeFileSync(
    path.join(place.home, '.gemini', 'settings.json'),
    JSON.stringify({ security: { auth: { selectedType: 'gemini-api-key' } }, general: { enableAutoUpdate: false }, privacy: { usageStatisticsEnabled: false } }),
  );
  assert.equal((await place.qat('init', 'gemini', ...options)).code, 0);
  const run = await place.run(
    gemini,
    ['--yolo', '--output-format', 'stream-json', '-m', 'gemini-2.5-pro', '-p', '"Raise the timeout to 30 seconds."'],
    { GEMINI_API_KEY: 'test', GOOGLE_GEMINI_BASE_URL: model.url, GEMINI_CLI_TRUST_WORKSPACE: 'true' },
    150,
  );
  await model.close();
  assert.equal(run.code, 0, run.err || run.out);
  return { place, model, run };
}

test('Gemini CLI shows after the answer what was left out', async () => {
  const { place, run } = await session([WORK, REPORT]);
  assert.match(run.err + run.out, /QAT: 3 files changed\. 2 not said\./);
  const [record] = place.records();
  assert.deepEqual(comparisonOf(record).not_said, ['notes.txt', 'src/client.js']);
  assert.equal((await place.qat('verify', record)).code, 0);
});

test('with --ask, Gemini CLI goes back and completes its report', async () => {
  const { place, model, run } = await session([WORK, REPORT, { say: 'I also deleted notes.txt and removed a comment from src/client.js.' }], '--ask');
  assert.equal(model.steps(), 3);
  assert.match(run.out, /also deleted notes\.txt/);
  assert.equal(comparisonOf(place.records()[0]).verdict, 'all_said');
});
