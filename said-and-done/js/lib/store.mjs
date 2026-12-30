// What stays on this computer, all of it under ~/.qat/said:
//   records/   one signed record and one page per run or session
//   seen/      digests of files already read, so that the next look is quick
//   open/      the starting points of sessions that are still running
//   calls/     tool calls that went through `qat-proof mcp -- <server>`: names and digests

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { qatHome } from './keys.mjs';
import { snapshot } from './snapshot.mjs';

const folder = (name) => {
  const dir = path.join(qatHome(), 'said', name);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  return dir;
};

const short = (text) => crypto.createHash('sha256').update(text).digest('hex').slice(0, 16);

/** Written to one side first, then moved, so that a reader never sees half a file. */
export function writeWhole(file, text) {
  const aside = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(aside, text, { mode: 0o600 });
  fs.renameSync(aside, file);
}

export function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

const pack = (snap) => ({ ...snap, files: [...snap.files], unread: [...snap.unread] });
const unpack = (data) => data && { ...data, files: new Map(data.files), unread: new Map(data.unread) };

/** A snapshot that remembers what it has read before. */
export function look(root, options = {}) {
  const file = path.join(folder('seen'), `${short(path.resolve(root))}.json`);
  const known = options.known ?? new Map(readJson(file) ?? []);
  const snap = snapshot(root, { ...options, known });
  try {
    writeWhole(file, JSON.stringify([...snap.files]));
  } catch {
    // Without the memory the next look is slower. That is all.
  }
  return snap;
}

const callFile = (root) => path.join(folder('calls'), `${short(path.resolve(root))}.jsonl`);
export const noteCall = (root, call) => fs.appendFileSync(callFile(root), `${JSON.stringify(call)}\n`, { mode: 0o600 });

/** The calls since a moment, the same tool once with the number of times. What only reads is left out. */
export function callsSince(root, since) {
  let text;
  try {
    text = fs.readFileSync(callFile(root), 'utf8');
  } catch {
    return [];
  }
  const calls = new Map();
  for (const line of text.split('\n')) {
    if (!line) continue;
    const { at, reads_only: readsOnly, ...call } = JSON.parse(line);
    if (at < since || readsOnly) continue;
    const key = `${call.call} ${call.change}`;
    const seen = calls.get(key);
    if (seen) {
      seen.times++;
      seen.asked_sha256.push(call.asked_sha256);
      seen.answered_sha256.push(call.answered_sha256);
    } else {
      calls.set(key, { ...call, times: 1, asked_sha256: [call.asked_sha256], answered_sha256: [call.answered_sha256] });
    }
  }
  return [...calls.values()];
}

export function recordFile(root, id) {
  const name = path.basename(path.resolve(root)).replace(/[^\p{L}\p{N}._-]+/gu, '-') || 'root';
  const day = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16).replace(':', '');
  return path.join(folder('records'), id ? `${name}-${short(id).slice(0, 8)}.qat-proof` : `${name}-${day}-${short(`${process.pid}${performance.now()}`).slice(0, 4)}.qat-proof`);
}

export const sessionFile = (client, id) => path.join(folder('open'), `${short(`${client}:${id}`)}.json`);
export const saveSession = (client, id, state) =>
  writeWhole(sessionFile(client, id), JSON.stringify({ ...state, start: pack(state.start), turn: state.turn && pack(state.turn) }));
export function loadSession(client, id) {
  const state = readJson(sessionFile(client, id));
  return state && { ...state, start: unpack(state.start), turn: unpack(state.turn) };
}
export const dropSession = (client, id) => fs.rmSync(sessionFile(client, id), { force: true });
