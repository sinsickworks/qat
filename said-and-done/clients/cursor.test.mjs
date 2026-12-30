// Cursor needs an account, so this is NOT a run inside Cursor. The hook gets the
// objects that Cursor documents for its events, in the order Cursor sends them.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { comparisonOf, room } from './room.mjs';

test('the hook entries are where Cursor looks for them, and the follow-up asks once', async () => {
  const place = room('cursor');
  assert.equal((await place.qat('init', 'cursor')).code, 0);
  const { version, hooks } = JSON.parse(fs.readFileSync(path.join(place.home, '.cursor', 'hooks.json'), 'utf8'));
  assert.equal(version, 1);

  const common = { conversation_id: 'c-1', generation_id: 'g-1', model: 'scripted', cursor_version: '3.0.0', workspace_roots: [place.project], user_email: null, transcript_path: null };
  const fire = (hook_event_name, more = {}) => {
    const [{ command }] = hooks[hook_event_name];
    const run = spawnSync(command, { shell: true, cwd: place.project, env: place.env, encoding: 'utf8', input: JSON.stringify({ ...common, hook_event_name, ...more }) });
    assert.equal(run.status, 0, run.stderr);
    return JSON.parse(run.stdout);
  };

  assert.deepEqual(fire('sessionStart', { session_id: 'c-1', is_background_agent: false, composer_mode: 'agent' }), {});
  assert.deepEqual(fire('beforeSubmitPrompt', { prompt: 'Raise the timeout to 30 seconds.', attachments: [] }), {});
  spawnSync(process.execPath, ['work.mjs'], { cwd: place.project });
  assert.deepEqual(fire('afterAgentResponse', { text: 'Done. I changed one file: config.json.' }), {});
  assert.match(fire('stop', { status: 'completed', loop_count: 0 }).followup_message, /leaves out changes[\s\S]*notes\.txt: deleted[\s\S]*src\/client\.js: changed/);
  assert.deepEqual(fire('afterAgentResponse', { text: 'I also deleted notes.txt and removed a comment from src/client.js.' }), {});
  assert.equal(fire('stop', { status: 'completed', loop_count: 1 }).followup_message, undefined);
  fire('sessionEnd', { session_id: 'c-1', reason: 'completed' });
  assert.equal(comparisonOf(place.records()[0]).verdict, 'all_said');
});
