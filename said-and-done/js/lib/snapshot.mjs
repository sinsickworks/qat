// What is in a folder: one entry per file, with the SHA-256 of its content.
//
// Reads files, never writes any. Follows no links. Some folders are not looked
// into, because programs fill them by the thousand (see UNREAD); for those the
// names of their entries are kept, so that "something was installed" stays visible.

import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { qatHome } from './keys.mjs';

/** Folders that are listed but not read. `--look <name>` reads one anyway. */
export const UNREAD = new Set([
  'node_modules', 'bower_components', '.venv', 'venv', '.tox', '.nox', '__pycache__', '.pytest_cache', '.mypy_cache',
  '.ruff_cache', '.hypothesis', '.next', '.nuxt', '.svelte-kit', '.turbo', '.parcel-cache', '.gradle', '.terraform',
  '.dart_tool', 'Pods', 'DerivedData', '.cache', '.pnpm-store', '.hg', '.svn', '.jj',
]);
const TOO_LARGE = 64 * 1024 * 1024;
const POSIX = process.platform !== 'win32';

const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');

/**
 * @typedef {{size: number, mode: number, mark: string, sha256: string|null, lines?: number, link?: true}} Entry
 *   `mark` is size, change time and file number: when it is the same, the content is not read again.
 * @typedef {{root: string, files: Map<string, Entry>, unread: Map<string, string[]>, problems: string[], git: object|null}} Snapshot
 *
 * @param {string} root
 * @param {{known?: Map<string, Entry>, look?: string[], skip?: string[], most?: number}} [options]
 *   `known`: entries of an earlier snapshot. `most`: stop with TOO_MANY beyond this number of files.
 * @returns {Snapshot}
 */
export function snapshot(root, { known, look = [], skip = [], most = Infinity } = {}) {
  const files = new Map();
  const unread = new Map();
  const problems = [];
  const ours = path.resolve(qatHome());
  const folders = [''];
  while (folders.length) {
    const folder = folders.pop();
    let entries;
    try {
      entries = fs.readdirSync(path.join(root, folder), { withFileTypes: true });
    } catch (error) {
      if (error.code !== 'ENOENT') problems.push(`${folder || '.'}: ${error.code}`);
      continue;
    }
    for (const entry of entries) {
      const relative = folder ? `${folder}/${entry.name}` : entry.name;
      if (entry.name === '.git' || skip.includes(entry.name) || skip.includes(relative)) continue;
      if (entry.isDirectory()) {
        if (path.resolve(root, relative) === ours) continue; // our own notes
        if (!look.includes(entry.name) && (UNREAD.has(entry.name) || isBuildFolder(root, relative, entry.name))) {
          unread.set(relative, namesIn(path.join(root, relative)));
        } else {
          folders.push(relative);
        }
        continue;
      }
      if (!entry.isFile() && !entry.isSymbolicLink()) continue; // sockets, pipes, devices
      if (files.size >= most) throw Object.assign(new Error(`more than ${most} files in ${root}`), { code: 'TOO_MANY' });
      try {
        files.set(relative, readEntry(path.join(root, relative), known?.get(relative)));
      } catch (error) {
        if (error.code !== 'ENOENT') problems.push(`${relative}: ${error.code}`);
      }
    }
  }
  return { root, files, unread, problems, git: gitState(root) };
}

function readEntry(file, before) {
  const stat = fs.lstatSync(file, { bigint: true });
  const size = Number(stat.size);
  const mode = POSIX ? Number(stat.mode) & 0o7777 : 0;
  const mark = `${stat.size}:${stat.ctimeNs}:${stat.mtimeNs}:${stat.ino}`;
  if (before?.mark === mark && before.mode === mode) return before;
  if (stat.isSymbolicLink()) {
    const target = fs.readlinkSync(file);
    return { size, mode, mark, sha256: sha256(target), link: true };
  }
  if (size > TOO_LARGE) return { size, mode, mark, sha256: null };
  const data = fs.readFileSync(file);
  const entry = { size: data.length, mode, mark, sha256: sha256(data) };
  if (!data.subarray(0, 8192).includes(0)) entry.lines = lineCount(data);
  return entry;
}

function lineCount(data) {
  let lines = 0;
  for (let at = data.indexOf(10); at !== -1; at = data.indexOf(10, at + 1)) lines++;
  return data.length > 0 && data[data.length - 1] !== 10 ? lines + 1 : lines;
}

/** Rust's `target` is only a build folder when Cargo made it. */
function isBuildFolder(root, relative, name) {
  return name === 'target' && fs.existsSync(path.join(root, relative, 'CACHEDIR.TAG'));
}

function namesIn(folder) {
  try {
    const names = [];
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      if (entry.name.startsWith('@') && entry.isDirectory()) {
        for (const inner of fs.readdirSync(path.join(folder, entry.name))) names.push(`${entry.name}/${inner}`);
      } else {
        names.push(entry.name);
      }
    }
    return names.sort();
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------- Git

/** Branches, tags, HEAD, settings and hooks of the repository this folder belongs to. Reads `.git`, runs nothing. */
export function gitState(root) {
  const dir = gitFolder(root);
  if (!dir) return null;
  const common = readText(path.join(dir, 'commondir'));
  const shared = common ? path.resolve(dir, common.trim()) : dir;
  const refs = {};
  if (fs.existsSync(path.join(shared, 'reftable'))) {
    const run = spawnSync('git', ['for-each-ref', '--format=%(objectname) %(refname)'], { cwd: root, encoding: 'utf8' });
    for (const line of (run.stdout ?? '').split('\n')) addRef(refs, line);
  } else {
    for (const line of (readText(path.join(shared, 'packed-refs')) ?? '').split('\n')) addRef(refs, line);
    walkRefs(shared, 'refs', refs);
  }
  const hooks = {};
  for (const name of namesIn(path.join(shared, 'hooks'))) {
    if (name.endsWith('.sample')) continue;
    const data = readData(path.join(shared, 'hooks', name));
    if (data) hooks[name] = sha256(data);
  }
  const config = readData(path.join(shared, 'config'));
  return {
    head: (readText(path.join(dir, 'HEAD')) ?? '').trim(),
    refs,
    config: config ? sha256(config) : null,
    hooks,
  };
}

function gitFolder(root) {
  for (let folder = path.resolve(root); ; folder = path.dirname(folder)) {
    const candidate = path.join(folder, '.git');
    const stat = fs.statSync(candidate, { throwIfNoEntry: false });
    if (stat?.isDirectory()) return candidate;
    if (stat?.isFile()) {
      const pointer = /^gitdir: (.+)$/m.exec(readText(candidate) ?? '');
      return pointer ? path.resolve(folder, pointer[1].trim()) : null;
    }
    if (path.dirname(folder) === folder) return null;
  }
}

function addRef(refs, line) {
  const match = /^([0-9a-f]{40,64}) (refs\/\S+)$/.exec(line);
  if (match) refs[match[2]] = match[1];
}

function walkRefs(shared, relative, refs) {
  let entries;
  try {
    entries = fs.readdirSync(path.join(shared, relative), { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const next = `${relative}/${entry.name}`;
    if (entry.isDirectory()) walkRefs(shared, next, refs);
    else addRef(refs, `${(readText(path.join(shared, next)) ?? '').trim()} ${next}`);
  }
}

function readData(file) {
  try {
    return fs.readFileSync(file);
  } catch {
    return null;
  }
}
const readText = (file) => readData(file)?.toString('utf8') ?? null;

// ---------------------------------------------------------------- the difference

const count = (value) => (value === undefined ? {} : { lines: value });

/**
 * Everything that is different, sorted by path.
 * @param {Snapshot} before @param {Snapshot} after
 */
export function difference(before, after) {
  const changes = [];
  const gone = new Map();
  for (const [file, old] of before.files) {
    const now = after.files.get(file);
    if (!now) {
      gone.set(file, old);
      continue;
    }
    if (now === old) continue;
    const content = old.sha256 === null || now.sha256 === null ? old.mark !== now.mark : old.sha256 !== now.sha256;
    if (content || Boolean(old.link) !== Boolean(now.link)) {
      changes.push({ path: file, change: 'modified', before: side(old), after: side(now) });
    } else if (old.mode !== now.mode) {
      changes.push({ path: file, change: 'mode', before: side(old), after: side(now) });
    }
  }
  for (const [file, now] of after.files) {
    if (before.files.has(file)) continue;
    // The same content under another name is a move, when only one file fits.
    const sources = now.size > 0 ? [...gone].filter(([, old]) => old.sha256 !== null && old.sha256 === now.sha256) : [];
    if (sources.length === 1) {
      const [[from, old]] = sources;
      gone.delete(from);
      changes.push({ path: file, from, change: 'moved', before: side(old), after: side(now) });
    } else {
      changes.push({ path: file, change: 'created', after: side(now) });
    }
  }
  for (const [file, old] of gone) changes.push({ path: file, change: 'deleted', before: side(old) });
  changes.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return [...changes, ...gitDifference(before.git, after.git, after.root)];
}

const side = ({ size, mode, sha256: digest, lines }) => ({
  bytes: size,
  ...count(lines),
  ...(POSIX ? { mode: mode.toString(8).padStart(4, '0') } : {}),
  sha256: digest,
});

function gitDifference(before, after, root) {
  if (!before || !after) return [];
  const changes = [];
  for (const ref of new Set([...Object.keys(before.refs), ...Object.keys(after.refs)])) {
    const old = before.refs[ref];
    const now = after.refs[ref];
    if (old === now) continue;
    const [, group, ...rest] = ref.split('/');
    const kind = { heads: 'branch', remotes: 'remote', tags: 'tag', stash: 'stash' }[group];
    if (!kind) continue;
    const entry = { ref: rest.join('/') || group, kind, change: old ? (now ? 'moved' : 'deleted') : 'created' };
    if (old) entry.before = old;
    if (now) entry.after = now;
    if (old && now && kind === 'branch') {
      const run = spawnSync('git', ['rev-list', '--count', `${old}..${now}`], { cwd: root, encoding: 'utf8' });
      if (run.status === 0) entry.commits = Number(run.stdout.trim());
    }
    changes.push(entry);
  }
  if (before.head !== after.head && after.head.startsWith('ref: ')) {
    const name = (head) => head.replace(/^ref: refs\/heads\//, '');
    changes.push({ ref: name(after.head), kind: 'head', change: 'switched', before: name(before.head), after: name(after.head) });
  }
  if (before.config !== after.config) {
    changes.push({ ref: '.git/config', kind: 'config', change: 'modified', before: before.config, after: after.config });
  }
  for (const name of new Set([...Object.keys(before.hooks), ...Object.keys(after.hooks)])) {
    const old = before.hooks[name];
    const now = after.hooks[name];
    if (old === now) continue;
    changes.push({
      path: `.git/hooks/${name}`,
      change: old ? (now ? 'modified' : 'deleted') : 'created',
      ...(old ? { before: { sha256: old } } : {}),
      ...(now ? { after: { sha256: now } } : {}),
    });
  }
  return changes.sort((a, b) => ((a.ref ?? a.path) < (b.ref ?? b.path) ? -1 : 1));
}

/** What was installed into, or removed from, the folders that are not read. */
export function unreadDifference(before, after) {
  const result = [];
  for (const folder of new Set([...before.unread.keys(), ...after.unread.keys()])) {
    const old = new Set(before.unread.get(folder) ?? []);
    const now = new Set(after.unread.get(folder) ?? []);
    const added = [...now].filter((name) => !old.has(name));
    const removed = [...old].filter((name) => !now.has(name));
    if (added.length || removed.length) result.push({ folder, added, removed });
  }
  return result.sort((a, b) => (a.folder < b.folder ? -1 : 1));
}
