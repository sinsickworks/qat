// Writes a `.qat-proof`, format qat-sijill/1. The format is described in
// docs/QAT_PROOF_SPEC.md; the verifier is the Rust one, compiled to WebAssembly.

import crypto from 'node:crypto';
import { blake3 } from './blake3.mjs';
import { canonical } from './canonical.mjs';

export const FORMAT = 'qat-sijill/1';
const FIRST = '0'.repeat(64);

const micros = () => Math.floor((performance.timeOrigin + performance.now()) * 1000);

/**
 * @param {Array<{kind: string, label: string, attributes: object, evidence: 'observed'|'inferred', parents?: number[]}>} entries
 *   `parents` are positions in this list, earlier than the entry itself.
 * @param {{publicKey: string, sign: (digest: Buffer) => string}} key
 */
export function writeRecord(entries, key) {
  const records = [];
  const nodes = {};
  let previous = FIRST;
  let clock = 0;
  entries.forEach((entry, index) => {
    clock = Math.max(clock, micros());
    const body = {
      attributes: entry.attributes,
      created_at_us: clock,
      evidence: entry.evidence,
      kind: entry.kind,
      label: entry.label,
      parents: (entry.parents ?? []).map((position) => records[position].node.id),
      public_key: key.publicKey,
      sequence: index + 1,
    };
    const text = canonical({ ...body, prev_hash: previous, record_type: 'node', version: 1 });
    const digest = blake3(Buffer.from(text));
    const id = digest.toString('hex');
    const node = {
      id,
      ...body,
      blake3: id,
      sha256: crypto.createHash('sha256').update(text).digest('hex'),
      signature: key.sign(digest),
    };
    records.push({ record_type: 'node', prev_hash: previous, node });
    nodes[id] = node;
    previous = id;
  });
  const now = Math.max(clock, micros());
  const payload = {
    format: FORMAT,
    issued_at_us: now,
    ledger_public_key: key.publicKey,
    snapshot: { as_of_us: now, head: records.length ? previous : '', records, nodes, edges: {} },
  };
  const digest = blake3(Buffer.from(canonical(payload)));
  return { ...payload, bundle_hash: digest.toString('hex'), signature: key.sign(digest) };
}
