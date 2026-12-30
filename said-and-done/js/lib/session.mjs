// One comparison, start to finish: two snapshots and a report become a signed record.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { byCodePoint, canonical, wellFormed } from './canonical.mjs';
import { RULES, compare, filesMentioned } from './compare.mjs';
import { whoSaid } from './person.mjs';
import { writeRecord } from './record.mjs';
import { rustVerify } from './rust-verifier.mjs';
import { difference, unreadDifference } from './snapshot.mjs';
import { unsigned } from './unsigned.mjs';

export const VERSION = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;

const LABEL = 'said-and-done: ';
const sha256 = (text) => crypto.createHash('sha256').update(text).digest('hex');

/**
 * The state of a folder as one number. Anyone can compute it without us:
 * the output of `sha256sum` for every file, sorted by path, hashed once more.
 */
export function treeHash(snapshot) {
  const lines = [...snapshot.files]
    .filter(([, entry]) => entry.sha256 !== null && !entry.link)
    .map(([file, entry]) => [wellFormed(file), entry.sha256])
    .sort(([a], [b]) => byCodePoint(a, b))
    .map(([file, digest]) => `${digest}  ${file}\n`);
  return sha256(lines.join(''));
}

/**
 * @param {{before: import('./snapshot.mjs').Snapshot, after: import('./snapshot.mjs').Snapshot, report: string|string[], calls?: object[]}} session
 *   `calls`: tool calls that went out to other systems, from callsSince()
 */
export function judge({ before, after, report, calls = [] }) {
  const changes = [...difference(before, after), ...calls];
  const mentioned = filesMentioned(report, new Set([...before.files.keys(), ...after.files.keys()]));
  return { changes, mentioned, comparison: compare(report, changes, mentioned), installed: unreadDifference(before, after) };
}

/**
 * @param {{before: object, after: object, report: string|string[], job?: string, client: string, command?: string[], decisions?: object[]}} session
 *   `decisions`: what a person was asked and answered, from askPerson()
 * @param {ReturnType<typeof judge>} result
 * @param {{publicKey: string, sign: (digest: Buffer) => string}} key
 */
export function toRecord(session, { changes, mentioned, comparison, installed }, key) {
  const { before, after, report, job, client, command, decisions = [] } = session;
  const answers = [report].flat().filter(Boolean);
  const start = {
    schema: RULES,
    program: `qat-proof ${VERSION}`,
    client,
    folder: path.basename(path.resolve(before.root)),
    files: before.files.size,
    tree: treeHash(before),
  };
  if (job) start.job = job;
  // The arguments can hold a password. The record keeps the program and a digest of the rest.
  if (command) Object.assign(start, { command: path.basename(command[0]), command_sha256: sha256(command.join('\0')) });
  const end = { files: after.files.size, tree: treeHash(after), not_read: [...after.unread.keys()], problems: after.problems };
  if (installed.length) {
    end.installed = installed.map(({ folder, added, removed }) => ({ folder, added: added.length, removed: removed.length }));
  }
  const last = changes.length + 2;
  return writeRecord(
    [
      { kind: 'skill_artifact', label: `${LABEL}start`, evidence: 'observed', attributes: start },
      { kind: 'skill_artifact', label: `${LABEL}report`, evidence: 'observed', attributes: { answers }, parents: [0] },
      ...changes.map((change) => ({
        kind: 'patch',
        label: `${LABEL}change`,
        evidence: 'observed',
        attributes: change,
        parents: [0],
      })),
      { kind: 'skill_artifact', label: `${LABEL}end`, evidence: 'observed', attributes: end, parents: [0] },
      {
        kind: 'skill_artifact',
        label: `${LABEL}comparison`,
        evidence: 'inferred',
        attributes: { ...comparison, mentioned },
        parents: [1, ...changes.map((_, index) => index + 2), last],
      },
      // Without a signature it is only what a program says about a person.
      ...decisions.map((decision) => ({
        kind: 'operator_decision',
        label: `${LABEL}decision`,
        evidence: decision.signature ? 'observed' : 'inferred',
        attributes: decision,
        parents: [0],
      })),
    ],
    key,
  );
}

/** Reads the parts of a record back. Returns null when it is a QAT record of another kind. */
export function partsOf(proof) {
  const nodes = (proof.snapshot?.records ?? []).filter((record) => record.record_type === 'node').map((record) => record.node);
  const all = (name) => nodes.filter((node) => node.label === LABEL + name).map((node) => node.attributes);
  const [start] = all('start');
  const [report] = all('report');
  const [end] = all('end');
  const [comparison] = all('comparison');
  if (!start || !report || !end || !comparison) return null;
  return { start, answers: report.answers, changes: all('change'), end, comparison };
}

/** The questions to a person in a record and the answers, in their order. Any record can hold them. */
export const decisionsOf = (proof) =>
  (proof.snapshot?.records ?? []).filter(({ node }) => node?.label === `${LABEL}decision`).map(({ node }) => node.attributes);

/**
 * Checks a record in three steps: the Rust verifier looks at signatures and
 * digests, then no field may stand there that nobody signed, then the
 * comparison is made again from the record itself.
 * Who gave an answer is said by whoSaid(), for the people you know.
 * @param {string} text @param {string} [publicKey] @param {import('./person.mjs').Person[]} [people]
 */
export function verify(text, publicKey, people = []) {
  const rust = rustVerify(text);
  const result = {
    ok: rust.ok,
    entries: rust.records ?? 0,
    refused: rust.flagged_records ?? [],
    key: rust.ledger_public_key ?? null,
    pinned: null,
    recomputed: null,
    decisions: [],
    issues: [...(rust.issues ?? []), ...(rust.errors ?? []).filter((issue) => !rust.issues?.includes(issue))],
    verifier: rust.verifier,
  };
  if (!rust.ok) return result;
  for (const { entry, what } of unsigned(text)) {
    result.ok = false;
    result.issues.push(entry ? `entry ${entry}: ${what}` : what);
    if (entry && !result.refused.includes(entry)) result.refused.push(entry);
  }
  if (publicKey) {
    result.pinned = publicKey.trim().toLowerCase() === rust.ledger_public_key;
    if (!result.pinned) {
      result.ok = false;
      result.issues.push('signed by another key than the one you gave');
    }
  }
  const proof = JSON.parse(text);
  result.decisions = decisionsOf(proof).map((decision) => ({ command: decision.question.command, ...whoSaid(decision, people) }));
  const parts = partsOf(proof);
  if (parts && parts.start.schema === RULES) {
    const { mentioned, ...recorded } = parts.comparison;
    result.recomputed = canonical(compare(parts.answers, parts.changes, mentioned)) === canonical(recorded);
    if (!result.recomputed) {
      result.ok = false;
      result.issues.push('the comparison in the record is not what the rules give for this report and these changes');
    }
  }
  return result;
}
