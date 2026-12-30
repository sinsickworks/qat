// `qat-proof -- <command>`: runs an agent, or any program, in this folder and compares.
//
// What the program prints on standard output is taken as its report and passed
// on unchanged. Our own words go to standard error, so a pipe stays a pipe.

import fs from 'node:fs';
import path from 'node:path';
import { ownKey } from './keys.mjs';
import { judge, toRecord } from './session.mjs';
import { contradictions, headline, inks, installedLines, shortPath, table } from './show.mjs';
import { start } from './spawn.mjs';
import { look, recordFile, writeWhole } from './store.mjs';

const REPORT_LIMIT = 64 * 1024;

export async function run(command, { folder = process.cwd(), out, json = false, strict = false, job, options = {} } = {}) {
  const root = path.resolve(folder);
  const before = look(root, options);
  const said = [];
  let size = 0;
  const code = await new Promise((resolve, reject) => {
    const child = start(command[0], command.slice(1), { cwd: root, stdio: ['inherit', 'pipe', 'inherit'] });
    child.on('error', (error) =>
      reject(error.code === 'ENOENT' ? new Error(`there is no program called ${command[0]} here`) : error),
    );
    child.stdout.on('data', (data) => {
      process.stdout.write(data);
      said.push(data);
      size += data.length;
      while (size - said[0].length > REPORT_LIMIT) size -= said.shift().length;
    });
    for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
    child.on('close', (status, signal) => resolve(signal ? 128 : status));
  });
  const after = look(root, options);
  const report = Buffer.concat(said)
    .toString('utf8')
    .replace(/\u001b\[[0-9;?]*[ -/]*[@-~]|\u001b\][^\u0007]*\u0007/g, '')
    .trim();

  const session = { before, after, report, job, client: 'run', command };
  const result = judge(session);
  const file = path.resolve(out ?? recordFile(root));
  writeWhole(file, `${JSON.stringify(toRecord(session, result, ownKey()), null, 1)}\n`);

  if (json) {
    process.stderr.write(`${JSON.stringify({ record: file, exit: code, ...result.comparison })}\n`);
  } else {
    print(result, file);
  }
  const verdict = result.comparison.verdict;
  if (code === 0 && strict && !['all_said', 'no_change'].includes(verdict)) return 3;
  return code;
}

export function print(result, file, stream = process.stderr) {
  const ink = inks(stream);
  const out = ['', `  ${ink.bright('QAT')}       ${ink.bright(headline(result))}`];
  const rows = table(result, ink);
  if (rows.length) out.push('', ...rows);
  const more = [...contradictions(result), ...installedLines(result)];
  if (more.length) out.push('', ...more.map((line) => `  ${' '.repeat(8)}  ${line}`));
  if (file) out.push('', `  ${ink.quiet('record  ')}  ${ink.quiet(shortPath(file))}`);
  stream.write(`${out.join('\n')}\n\n`);
}

export function readRecord(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (error) {
    throw new Error(error.code === 'ENOENT' ? `there is no file ${file}` : error.message);
  }
}
