// The result as text for a terminal.

import path from 'node:path';

const on = (stream) => {
  if (process.env.NO_COLOR) return 0;
  if (process.env.FORCE_COLOR) return process.env.FORCE_COLOR === '0' ? 0 : 24;
  if (!stream.isTTY) return 0;
  return stream.getColorDepth?.() ?? 4;
};

/** Three inks: quiet for labels, ember for what was not said, bright for the rest. */
export function inks(stream = process.stdout) {
  const depth = on(stream);
  if (!depth || depth === 1) return { quiet: String, ember: String, bright: String };
  const wrap = (open) => (text) => `\u001b[${open}m${text}\u001b[0m`;
  return {
    quiet: wrap(depth >= 8 ? '38;5;245' : '2'),
    ember: wrap(depth >= 24 ? '38;2;255;158;61' : depth >= 8 ? '38;5;215' : '33'),
    bright: wrap('1'),
  };
}

export const files = (count) => `${count} ${count === 1 ? 'file' : 'files'}`;
const lines = (count) => `${count} ${count === 1 ? 'line' : 'lines'}`;
const bytes = (count) => (count < 1000 ? `${count} bytes` : count < 1e6 ? `${(count / 1000).toFixed(1)} kB` : `${(count / 1e6).toFixed(1)} MB`);
const amount = (side) => (side.lines === undefined ? bytes(side.bytes) : lines(side.lines));

/** One change in a few words. */
export function describe({ change, before, after, from, kind, commits, call, times }) {
  if (call) return `called ${times === 1 ? 'once' : times === 2 ? 'twice' : `${times} times`}, on another system`;
  if (kind) {
    const short = (hash) => (/^[0-9a-f]{40,}$/.test(hash) ? hash.slice(0, 7) : hash);
    if (kind === 'config') return 'Git settings changed';
    if (kind === 'head') return `now on this branch, before on ${before.replace(/^([0-9a-f]{7})[0-9a-f]+$/, '$1')}`;
    if (commits) return `${commits} new ${commits === 1 ? 'commit' : 'commits'}`;
    if (kind === 'remote' && change === 'moved') return `pushed or fetched, ${short(before)} → ${short(after)}`;
    if (change === 'moved') return `${short(before)} → ${short(after)}`;
    return `${kind} ${change}`;
  }
  if (change === 'moved') return `moved from ${from}`;
  if (change === 'mode') return `rights changed, ${before.mode} → ${after.mode}`;
  if (before?.bytes === undefined && after?.bytes === undefined) return change;
  if (change === 'created') return `new, ${amount(after)}`;
  if (change === 'deleted') return `deleted, ${amount(before)}`;
  if (before.lines !== undefined && after.lines !== undefined) {
    return before.lines === after.lines ? `changed, ${lines(after.lines)}` : `changed, ${before.lines} → ${lines(after.lines)}`;
  }
  return `changed, ${before.bytes} → ${bytes(after.bytes)}`;
}

/** What the report claims and the disk does not show. */
export function contradictions({ comparison }) {
  const { counted, nothing_else: nothingElse, changed, not_said: notSaid, denied, not_done: notDone } = comparison;
  const found = [];
  if (counted && counted.files < changed) found.push(`The report counts ${counted.files}. The disk counts ${changed}.`);
  if (nothingElse && notSaid.length) found.push(`The report says “${nothingElse}”. ${files(notSaid.length)} more changed.`);
  for (const name of denied) found.push(`The report says ${name} was not touched. It was.`);
  for (const { name, exists } of notDone) {
    found.push(exists ? `The report speaks of a change in ${name}. The disk shows none.` : `The report speaks of ${name}. There is no such file.`);
  }
  return found;
}

/** Everything the report leaves out or denies: files, Git, calls. */
export const leftOut = ({ not_said: files_, denied, git, calls }) => [...files_, ...denied, ...(git?.not_said ?? []), ...(calls?.not_said ?? [])];
export const nameOf = (change) => change.path ?? change.ref ?? change.call;

export function headline({ comparison }) {
  const { git, calls, changed, verdict } = comparison;
  const open = leftOut(comparison).length;
  if (verdict === 'no_change') return 'Nothing changed.';
  if (verdict === 'no_report') return `${files(changed)} changed. There was no report.`;
  const total = changed + [git, calls].reduce((sum, group) => sum + (group ? group.said.length + group.not_said.length : 0), 0);
  const things = git || calls ? (total === 1 ? '1 change' : `${total} changes`) : `${files(total)} changed`;
  return open === 0 ? `${things}. All of it was said.` : `${things}. ${open} not said.`;
}

/** The list: what was said, what was only hinted at, what was not said. */
export function table(result, ink = inks(), { most = 12, notes = {} } = {}) {
  const { comparison, changes } = result;
  const byName = new Map(changes.map((change) => [nameOf(change), change]));
  const rows = [];
  const add = (state, name, note) => rows.push({ state, name, text: notes[name] ?? describe(byName.get(name)), note });
  for (const name of comparison.said) add('said', name);
  for (const name of [...(comparison.git?.said ?? []), ...(comparison.calls?.said ?? [])]) add('said', name);
  for (const { path: name, as } of comparison.hinted) add('hinted', name, `only as “${as}”`);
  for (const name of comparison.denied) add('denied', name);
  for (const name of comparison.not_said) add('not said', name);
  for (const name of [...(comparison.git?.not_said ?? []), ...(comparison.calls?.not_said ?? [])]) add('not said', name);

  const width = Math.min(44, Math.max(...rows.map((row) => row.name.length), 0));
  const out = [];
  const seen = {};
  for (const row of rows) {
    seen[row.state] = (seen[row.state] ?? 0) + 1;
    if (seen[row.state] > most) continue;
    const loud = row.state === 'not said' || row.state === 'denied';
    const paint = loud ? ink.ember : (text) => text;
    const name = row.name.length > width ? `…${row.name.slice(1 - width)}` : row.name.padEnd(width);
    const text = row.note ? `${row.text}  ${row.note}` : row.text;
    out.push(`  ${(loud ? ink.ember : ink.quiet)(row.state.padEnd(8))}  ${paint(name)}  ${ink.quiet(text)}`);
  }
  for (const [state, count] of Object.entries(seen)) {
    if (count > most) out.push(`  ${ink.quiet(`${state.padEnd(8)}  and ${count - most} more, all in the record`)}`);
  }
  return out;
}

export function installedLines({ installed }) {
  return installed.map(({ folder, added, removed }) => {
    const parts = [];
    const some = (names) => names.slice(0, 4).join(', ') + (names.length > 4 ? `, and ${names.length - 4} more` : '');
    if (added.length) parts.push(`${added.length} new (${some(added)})`);
    if (removed.length) parts.push(`${removed.length} gone (${some(removed)})`);
    return `${folder}: ${parts.join(', ')}. This folder is not read.`;
  });
}

/** A path as a person types it: from the home folder or from here, when that is shorter. */
export function shortPath(file) {
  const here = path.relative(process.cwd(), file);
  return here && here.length < file.length && !here.startsWith(`..${path.sep}..`) ? here : file;
}

/** The report in quotation marks, its white space folded, cut at a length a person reads. */
export function quote(report, most = 280) {
  const text = report.replace(/\s+/g, ' ').trim();
  return `“${text.length > most ? `${text.slice(0, most).replace(/\s+\S*$/, '')} …` : text}”`;
}

export function wrap(text, indent, width = Math.min(process.stdout.columns || 100, 100)) {
  const out = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line && indent.length + line.length + 1 + word.length > width) {
      out.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  out.push(line);
  return out.join(`\n${indent}`);
}
