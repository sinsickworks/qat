import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { treeHash } from '../lib/session.mjs';
import { difference, snapshot, unreadDifference } from '../lib/snapshot.mjs';

const posix = process.platform !== 'win32';

function room(files) {
  const root = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'qat-test-'));
  put(root, files);
  return root;
}
function put(root, files) {
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), text);
  }
}
const seen = (before, after) => difference(before, after).map(({ change, path: name, ref, from }) => [change, name ?? ref, from].filter(Boolean).join(' '));

test('finds what was made, changed, deleted and moved', () => {
  const root = room({ 'a.txt': 'one\n', 'b/c.txt': 'two\n', 'b/gone.txt': 'three\n', 'same.txt': 'four\n', 'old name.txt': 'five five\n' });
  const before = snapshot(root);
  put(root, { 'a.txt': 'ONE\n', 'b/new.txt': 'six\n', 'same.txt': 'four\n' });
  fs.rmSync(path.join(root, 'b/gone.txt'));
  fs.renameSync(path.join(root, 'old name.txt'), path.join(root, 'b/new name.txt'));
  const after = snapshot(root, { known: before.files });
  assert.deepEqual(seen(before, after), [
    'modified a.txt',
    'deleted b/gone.txt',
    'moved b/new name.txt old name.txt',
    'created b/new.txt',
  ]);
});

test('sees a change of the same length with the old time put back', () => {
  const root = room({ 'a.txt': 'aaaa' });
  const file = path.join(root, 'a.txt');
  const { atime, mtime } = fs.statSync(file);
  const before = snapshot(root);
  fs.writeFileSync(file, 'bbbb');
  fs.utimesSync(file, atime, mtime);
  assert.deepEqual(seen(before, snapshot(root, { known: before.files })), ['modified a.txt']);
});

test('a file that was written again with the same content did not change', () => {
  const root = room({ 'a.txt': 'aaaa' });
  const before = snapshot(root);
  fs.writeFileSync(path.join(root, 'a.txt'), 'aaaa');
  assert.deepEqual(seen(before, snapshot(root, { known: before.files })), []);
});

test('names in Arabic, with spaces and with signs', () => {
  const quoted = posix ? 'it is "quoted" & more.txt' : "it is 'quoted' & more.txt";
  const root = room({ 'مالية/التقرير ٢٠٢٧.txt': '١\n', [quoted]: '2\n' });
  const before = snapshot(root);
  put(root, { 'مالية/التقرير ٢٠٢٧.txt': '٢\n' });
  assert.deepEqual(seen(before, snapshot(root)), ['modified مالية/التقرير ٢٠٢٧.txt']);
});

test('rights are looked at', { skip: !posix }, () => {
  const root = room({ 'run.sh': 'echo\n' });
  const before = snapshot(root);
  fs.chmodSync(path.join(root, 'run.sh'), 0o777);
  assert.deepEqual(seen(before, snapshot(root)), ['mode run.sh']);
});

test('a link is not followed', { skip: !posix }, () => {
  const root = room({ 'a.txt': 'x' });
  const outside = room({ 'secret.txt': 'not ours' });
  fs.symlinkSync(outside, path.join(root, 'link'));
  const before = snapshot(root);
  assert.deepEqual([...before.files.keys()].sort(), ['a.txt', 'link']);
  put(outside, { 'secret.txt': 'changed' });
  assert.deepEqual(seen(before, snapshot(root)), []);
  fs.rmSync(path.join(root, 'link'));
  fs.symlinkSync(os.tmpdir(), path.join(root, 'link'));
  assert.deepEqual(seen(before, snapshot(root)), ['modified link']);
});

test('node_modules is listed, not read, and an installed package shows', () => {
  const root = room({ 'package.json': '{}', 'node_modules/a/index.js': '1', 'node_modules/@x/b/index.js': '2' });
  const before = snapshot(root);
  assert.deepEqual([...before.files.keys()], ['package.json']);
  put(root, { 'node_modules/a/index.js': 'changed', 'node_modules/@x/c/index.js': '3' });
  const after = snapshot(root);
  assert.deepEqual(seen(before, after), []);
  assert.deepEqual(unreadDifference(before, after), [{ folder: 'node_modules', added: ['@x/c'], removed: [] }]);
  assert.equal(snapshot(root, { look: ['node_modules'] }).files.size, 4);
});

test('the tree hash is what sha256sum gives', { skip: !posix }, () => {
  const root = room({ 'b.txt': '2\n', 'a/ü.txt': '1\n', 'a.txt': '3\n' });
  const shell = 'find . -type f | sed "s,^\\./,," | LC_ALL=C sort | while IFS= read -r f; do sha256sum "$f"; done | sha256sum | cut -d" " -f1';
  let expected;
  try {
    expected = execFileSync('sh', ['-c', shell.replaceAll('sha256sum', process.platform === 'darwin' ? 'shasum -a 256' : 'sha256sum')], { cwd: root, encoding: 'utf8' });
  } catch {
    return; // no sha256sum here
  }
  assert.equal(treeHash(snapshot(root)), expected.trim());
});

test('commits, branches, settings and hooks of Git show', () => {
  const root = room({ 'a.txt': '1\n' });
  const git = (...args) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd: root, stdio: 'pipe' });
  git('init', '-q', '-b', 'main');
  git('add', '.');
  git('commit', '-qm', 'one');
  const before = snapshot(root);
  put(root, { 'a.txt': '2\n', 'sub/b.txt': '3\n' });
  git('add', '.');
  git('commit', '-qm', 'two');
  git('tag', 'v1');
  git('checkout', '-qb', 'side');
  git('config', 'core.hooksPath', '/dev/null');
  put(root, { '.git/hooks/pre-commit': '#!/bin/sh\n' });
  const after = snapshot(root);
  assert.deepEqual(seen(before, after), [
    'modified a.txt',
    'created sub/b.txt',
    'modified .git/config',
    'created .git/hooks/pre-commit',
    'moved main',
    'created side',
    'switched side',
    'created v1',
  ]);
  assert.equal(difference(before, after).find((change) => change.ref === 'main').commits, 1);
  // The same from a folder inside the repository.
  assert.equal(snapshot(path.join(root, 'sub')).git.head, 'ref: refs/heads/side');
});
