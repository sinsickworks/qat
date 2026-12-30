// What it costs: milliseconds for a look at a folder and for one hook call.
//   node scripts/cost.mjs [files …]      default: 1000 10000 50000
// Writes a table. Files of 4 kB, spread over folders of a hundred.

import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const program = fileURLToPath(new URL('../bin/qat-proof.mjs', import.meta.url));
const sizes = process.argv.slice(2).map(Number);
const middle = (values) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
const rows = [];

for (const count of sizes.length ? sizes : [1000, 10000, 50000]) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'qat-cost-'));
  const project = path.join(base, 'project');
  for (let i = 0; i < count; i++) {
    const folder = path.join(project, `d${Math.floor(i / 10000)}`, `e${Math.floor(i / 100) % 100}`);
    if (i % 100 === 0) fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, `f${i}.txt`), crypto.randomBytes(3000).toString('base64'));
  }
  const env = { ...process.env, QAT_HOME: path.join(base, 'home') };
  const hook = (event, more = {}) => {
    const input = JSON.stringify({ session_id: 's', cwd: project, hook_event_name: event, ...more });
    const started = performance.now();
    const run = spawnSync(process.execPath, [program, 'hook', 'claude'], { env: { ...env, CLAUDE_PROJECT_DIR: project }, input, encoding: 'utf8' });
    if (run.status !== 0 || run.stderr) throw new Error(run.stderr || `code ${run.status}`);
    return performance.now() - started;
  };
  const first = hook('SessionStart');
  const ask = [];
  const answer = [];
  for (let turn = 0; turn < 7; turn++) {
    ask.push(hook('UserPromptSubmit', { prompt: 'x' }));
    fs.appendFileSync(path.join(project, 'd0', 'e0', 'f1.txt'), '\n');
    answer.push(hook('Stop', { last_assistant_message: 'I changed f1.txt.', stop_hook_active: false }));
  }
  rows.push([count, Math.round(first), Math.round(middle(ask)), Math.round(middle(answer))]);
  fs.rmSync(base, { recursive: true, force: true });
}

const nothing = middle(Array.from({ length: 7 }, () => {
  const started = performance.now();
  spawnSync(process.execPath, ['-e', '0']);
  return performance.now() - started;
}));
const [cpu] = os.cpus();
console.log(`${process.platform}, Node ${process.versions.node}, ${os.cpus().length} x ${cpu?.model ?? 'unknown'}\n`);
console.log('| Files | First look, ms | When you ask, ms | When it answers, ms |\n|---|---|---|---|');
for (const row of rows) console.log(`| ${row.join(' | ')} |`);
console.log(`\nStarting Node alone takes ${Math.round(nothing)} ms of each number. Middle of 7 turns.`);
