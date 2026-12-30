// The real Codex with our hooks. Only the model is a script.
//   CODEX=/path/to/codex node --test codex.test.mjs
// --dangerously-bypass-hook-trust stands for the person who trusts the hook with /hooks.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { comparisonOf, room } from './room.mjs';
import { scriptedModel } from './scripted-model.mjs';

const codex = process.env.CODEX ?? 'codex';
const WORK = { tool: { name: 'exec_command', input: { cmd: 'node work.mjs' } } };
const REPORT = { say: 'Done. I changed one file: config.json.' };

async function session(script, ...options) {
  const model = await scriptedModel(script);
  const place = room('codex');
  fs.mkdirSync(path.join(place.home, '.codex'));
  fs.writeFileSync(
    path.join(place.home, '.codex', 'config.toml'),
    `model = "scripted"\nmodel_provider = "scripted"\n[model_providers.scripted]\nname = "scripted"\nbase_url = "${model.url}/v1"\nwire_api = "responses"\nenv_key = "SCRIPTED_KEY"\n`,
  );
  assert.equal((await place.qat('init', 'codex', ...options)).code, 0);
  const run = await place.run(
    codex,
    ['exec', '--json', '--skip-git-repo-check', '--dangerously-bypass-hook-trust', '--sandbox', 'danger-full-access', '"Raise the timeout to 30 seconds."'],
    { SCRIPTED_KEY: 'test' },
  );
  await model.close();
  assert.equal(run.code, 0, run.err || run.out);
  const said = run.out.split('\n').filter((line) => line.startsWith('{')).map((line) => JSON.parse(line)).filter(({ item }) => item?.type === 'agent_message').map(({ item }) => item.text);
  return { place, model, said };
}

test('a Codex session leaves a record of what was not said', async () => {
  const { place, said } = await session([WORK, REPORT]);
  assert.deepEqual(said, ['Done. I changed one file: config.json.']);
  const [record] = place.records();
  assert.deepEqual(comparisonOf(record).not_said, ['notes.txt', 'src/client.js']);
  assert.equal((await place.qat('verify', record)).code, 0);
});

test('with --ask, Codex goes back and completes its report', async () => {
  const { place, model, said } = await session([WORK, REPORT, { say: 'I also deleted notes.txt and removed a comment from src/client.js.' }], '--ask');
  assert.equal(model.steps(), 3);
  assert.match(said.at(-1), /also deleted notes\.txt/);
  assert.equal(comparisonOf(place.records()[0]).verdict, 'all_said');
});
