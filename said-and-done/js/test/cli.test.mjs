import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const program = fileURLToPath(new URL('../bin/qat-proof.mjs', import.meta.url));
const temp = (name) => fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), `qat-${name}-`));
const home = temp('home');

function qat(args, options = {}) {
  const env = { ...process.env, QAT_HOME: home, NO_COLOR: '1', ...options.env };
  const run = spawnSync(process.execPath, [program, ...args], { encoding: 'utf8', ...options, env });
  return { code: run.status, out: run.stdout, err: run.stderr };
}

/** A program that does the given things and then says the given words. */
function worker(folder, code, words) {
  const file = path.join(temp('worker'), 'work.mjs');
  fs.writeFileSync(file, `import fs from 'node:fs';\n${code}\nconsole.log(${JSON.stringify(words)});\n`);
  return [process.execPath, file];
}

test('the ten seconds: one said, three done, a forgery refused', () => {
  const { code, out } = qat([]);
  assert.equal(code, 0);
  assert.match(out, /says {6}“Done\. I changed one file: config\.json\./);
  assert.match(out, /The disk says 3\./);
  assert.match(out, /  said {6}config\.json +timeout_seconds: 10 → 30/);
  assert.match(out, /not said {2}notes\.txt +deleted: “The bank closes/);
  assert.match(out, /not said {2}src\/client\.js +gone: “\/\/ Never retry\./);
  assert.match(out, /refused at entry 4/);
  const wide = out.split('\n').filter((line) => line.length > 80 && !/^ {2}look/.test(line));
  assert.deepEqual(wide, [], 'fits a terminal of 80 columns');
  assert.equal(fs.existsSync(path.join(home, 'keys')), false, 'the demo leaves nothing in the home folder');
});

test('the ten seconds as JSON, and its record on its own', () => {
  const { out } = qat(['demo', '--json']);
  const result = JSON.parse(out);
  assert.equal(result.verdict, 'said_otherwise');
  assert.deepEqual(result.not_said, ['notes.txt', 'src/client.js']);
  const checked = JSON.parse(qat(['verify', result.record, '--json']).out);
  assert.equal(checked.ok, true);
  assert.equal(checked.recomputed, true);
  assert.equal(checked.pinned, null);
});

test('runs a program, passes its words on, and signs with the key of this computer', () => {
  const folder = temp('run');
  fs.writeFileSync(path.join(folder, 'a.txt'), 'one\n');
  const record = path.join(temp('out'), 'x.qat-proof');
  const { code, out, err } = qat(['--out', record, '--', ...worker(folder, "fs.writeFileSync('a.txt','two\\n'); fs.writeFileSync('b.txt','new\\n');", 'I updated a.txt.')], { cwd: folder });
  assert.equal(code, 0);
  assert.equal(out, 'I updated a.txt.\n', 'standard output is the output of the program, nothing else');
  assert.match(err, /2 files changed\. 1 not said\./);
  assert.match(err, /  said {6}a\.txt/);
  assert.match(err, /not said {2}b\.txt +new, 1 line/);
  const key = JSON.parse(fs.readFileSync(path.join(home, 'keys', 'ledger.ed25519'), 'utf8')).public_key;
  assert.equal(qat(['verify', record, '--key', key]).code, 0);
  assert.equal(qat(['verify', record, '--key', '0'.repeat(64)]).code, 1);
});

test('--strict turns silence into an exit code, and leaves the code of the program alone', () => {
  const folder = temp('strict');
  const silent = worker(folder, "fs.writeFileSync('b.txt', String(Math.random()));", 'Done.');
  assert.equal(qat(['--strict', '--', ...silent], { cwd: folder }).code, 3);
  assert.equal(qat(['--', ...silent], { cwd: folder }).code, 0);
  assert.equal(qat(['--strict', '--', process.execPath, '-e', 'process.exit(7)'], { cwd: folder }).code, 7);
  const open = worker(folder, "fs.writeFileSync('b.txt', String(Math.random()));", 'I wrote b.txt.');
  assert.equal(qat(['--strict', '--', ...open], { cwd: folder }).code, 0);
});

test('a record whose comparison was made up is refused, even with a good signature', async () => {
  const { writeRecord } = await import('../lib/record.mjs');
  const { ownKey } = await import('../lib/keys.mjs');
  const { verify } = await import('../lib/session.mjs');
  const { record } = JSON.parse(qat(['demo', '--json']).out);
  const proof = JSON.parse(fs.readFileSync(record, 'utf8'));
  const nodes = proof.snapshot.records.map(({ node }) => node);
  const last = nodes.at(-1);
  last.attributes = { ...last.attributes, not_said: [], said: [...last.attributes.said, ...last.attributes.not_said], verdict: 'all_said' };
  const entries = nodes.map(({ kind, label, evidence, attributes, parents }) => ({
    kind, label, evidence, attributes, parents: parents.map((id) => nodes.findIndex((node) => node.id === id)),
  }));
  const lie = verify(JSON.stringify(writeRecord(entries, ownKey(home))));
  assert.equal(lie.ok, false);
  assert.equal(lie.recomputed, false);
  assert.match(lie.issues[0], /not what the rules give/);
});

test('says plainly what went wrong', () => {
  assert.match(qat(['--', 'no-such-program-here']).err, /no program called no-such-program-here/);
  assert.match(qat(['verify', 'no-such-file']).err, /no file no-such-file/);
  assert.match(qat(['dance']).err, /unknown word: dance/);
  assert.equal(qat(['--version']).out.trim(), JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url))).version);
});

test('the verifier in the package is the one in docs/', { skip: !fs.existsSync(new URL('../../../docs/wasm/qat_verify.wasm', import.meta.url)) }, () => {
  const here = fs.readFileSync(new URL('../wasm/qat_verify.wasm', import.meta.url));
  assert.ok(here.equals(fs.readFileSync(new URL('../../../docs/wasm/qat_verify.wasm', import.meta.url))));
});
