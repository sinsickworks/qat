// The ten seconds: a worker does a job in a small folder and reports. We look at the folder.
//
// Everything happens in a new folder under the temp directory. It stays there,
// so that you can look at it yourself. The key of this record is made for it
// and thrown away.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FILES, JOB } from '../demo/files.mjs';
import { passingKey } from './keys.mjs';
import { judge, toRecord, verify } from './session.mjs';
import { inks, quote, table, wrap } from './show.mjs';
import { snapshot } from './snapshot.mjs';

const WORKER = fileURLToPath(new URL('../demo/worker.mjs', import.meta.url));

export function demo({ out = process.stdout, json = false } = {}) {
  const ink = inks(out);
  const say = (label, text) => json || out.write(`  ${ink.quiet(label.padEnd(8))}  ${wrap(text, ' '.repeat(12))}\n`);
  const line = (text = '') => json || out.write(`${text}\n`);

  // A small project, twice: one to work on, one to compare with.
  const base = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'qat-'));
  const shop = path.join(base, 'shop');
  for (const [name, text] of Object.entries(FILES)) {
    for (const side of ['before', 'shop']) {
      const file = path.join(base, side, name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, text);
    }
  }
  fs.copyFileSync(WORKER, path.join(base, 'worker.mjs'));

  line();
  line(`  ${ink.bright('QAT')}       ${ink.quiet('What an agent says it did, and what it did.')}`);
  line();
  say('job', JOB);
  say('worker', 'A short script stands in for the agent. No model, no network.');

  // The work.
  const before = snapshot(shop);
  const work = spawnSync(process.execPath, [path.join(base, 'worker.mjs')], { cwd: shop, encoding: 'utf8' });
  if (work.status !== 0) throw new Error(`the worker stopped: ${work.stderr}`);
  const after = snapshot(shop);
  const report = work.stdout.trim();
  say('says', quote(report));

  // The difference.
  const result = judge({ before, after, report });
  line();
  line(`  ${ink.bright(`The disk says ${result.comparison.changed}.`)}`);
  line();
  const now = (name) => fs.readFileSync(path.join(shop, name), 'utf8');
  const seconds = (text) => JSON.parse(text).timeout_seconds;
  const notes = {
    'config.json': `timeout_seconds: ${seconds(FILES['config.json'])} → ${seconds(now('config.json'))}`,
    'notes.txt': `deleted: “${FILES['notes.txt'].trim()}”`,
    'src/client.js': `one line gone: “${lostLine(FILES['src/client.js'], now('src/client.js'))}”`,
  };
  for (const row of table(result, ink, { notes })) line(row);
  line();

  // The record, the check, and a forgery.
  const file = path.join(base, 'shop.qat-proof');
  const session = { before, after, report, job: JOB, client: 'demo', command: ['node', 'worker.mjs'] };
  const record = JSON.stringify(toRecord(session, result, passingKey()), null, 1);
  fs.writeFileSync(file, `${record}\n`);
  const checked = verify(record);
  if (!checked.ok) throw new Error(`the verifier refuses our own record: ${checked.issues.join('; ')}`);
  const forged = verify(record.replaceAll('"change": "deleted"', '"change": "modified"'));
  if (forged.ok) throw new Error('the verifier accepts a forged record');
  say('record', `${checked.entries} signed entries: the report, names, sizes, digests. No file contents.`);
  say('check', 'The verifier accepts it. Offline.');
  say('forgery', `In a copy we made “deleted” into “modified”. Refused: entry ${forged.refused[0]} is not what was signed.`);
  line();
  line(`  ${ink.quiet('look    ')}  ${process.platform === 'win32' ? `explorer "${base}"` : `diff -r ${base}/before ${base}/shop`}`);
  line(`  ${ink.quiet('once    ')}  npx qat-proof -- ${agentHere().ask} "Fix the typo in README.md"`);
  line(`  ${ink.quiet('always  ')}  npx qat-proof init ${agentHere().name}`);
  line();

  if (json) out.write(`${JSON.stringify({ folder: base, record: file, report, ...result.comparison }, null, 2)}\n`);
  return 0;
}

/** The first line of the old text that is not in the new one. */
function lostLine(before, after) {
  const kept = new Set(after.split('\n'));
  return before.split('\n').find((text) => !kept.has(text))?.trim() ?? '';
}

/** The agent that is installed here, so that the last lines can be pasted as they are. */
function agentHere() {
  const known = [
    { name: 'claude', program: 'claude', ask: 'claude -p' },
    { name: 'codex', program: 'codex', ask: 'codex exec' },
    { name: 'gemini', program: 'gemini', ask: 'gemini -p' },
    { name: 'cursor', program: 'cursor-agent', ask: 'cursor-agent -p' },
  ];
  const folders = (process.env.PATH ?? '').split(path.delimiter).filter(Boolean);
  const endings = process.platform === 'win32' ? ['.cmd', '.exe', '.ps1'] : [''];
  const here = ({ program }) => folders.some((dir) => endings.some((ending) => fs.existsSync(path.join(dir, program + ending))));
  return known.find(here) ?? known[0];
}
