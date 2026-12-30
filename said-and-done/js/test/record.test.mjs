import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { blake3 } from '../lib/blake3.mjs';
import { byCodePoint, canonical } from '../lib/canonical.mjs';
import { passingKey } from '../lib/keys.mjs';
import { writeRecord } from '../lib/record.mjs';
import { rustVerify } from '../lib/rust-verifier.mjs';
import { verify } from '../lib/session.mjs';

const official = JSON.parse(fs.readFileSync(new URL('./blake3-vectors.json', import.meta.url)));

test('BLAKE3 agrees with the 35 official test vectors', () => {
  for (const { input_len, hash } of official.cases) {
    const input = Uint8Array.from({ length: input_len }, (_, i) => i % 251);
    assert.equal(blake3(input).toString('hex'), hash.slice(0, 64), `length ${input_len}`);
  }
  assert.equal(official.cases.length, 35);
});

test('keys are sorted by code point, not by UTF-16 unit', () => {
  // U+FF5E sorts before U+1F600, but its UTF-16 unit is larger than the surrogate D83D.
  assert.ok(byCodePoint('\uFF5E', '\u{1F600}') < 0);
  assert.ok('\uFF5E' > '\u{1F600}');
  assert.equal(canonical({ '\u{1F600}': 1, '\uFF5E': 2, a: 3 }), '{"a":3,"\uFF5E":2,"\u{1F600}":1}');
});

test('a record refuses a number that is not whole', () => {
  assert.throws(() => canonical({ a: 1.5 }), /whole numbers/);
  assert.throws(() => canonical({ a: 2 ** 53 }), /whole numbers/);
});

const entries = [
  { kind: 'skill_artifact', label: 'one', evidence: 'observed', attributes: { text: 'tab\t quote" \\ ملف ١ \u{1F600} \u0001' } },
  { kind: 'patch', label: 'two', evidence: 'observed', attributes: { 'اسم.txt': null, '\uFF5E': [1, { b: true, a: false }] }, parents: [0] },
  { kind: 'skill_artifact', label: 'three', evidence: 'inferred', attributes: {}, parents: [0, 1] },
];

test('the Rust verifier accepts what we write', () => {
  const report = rustVerify(JSON.stringify(writeRecord(entries, passingKey())));
  assert.deepEqual(report.issues, []);
  assert.equal(report.ok, true);
  assert.equal(report.records, 3);
});

test('the Rust verifier refuses every single changed word', () => {
  const proof = writeRecord(entries, passingKey());
  const changes = {
    'the text of a record': (p) => (p.snapshot.records[0].node.attributes.text = 'other'),
    'the label of a record': (p) => (p.snapshot.records[1].node.label = 'too'),
    'the class of a record': (p) => (p.snapshot.records[2].node.evidence = 'observed'),
    'a missing record': (p) => p.snapshot.records.pop(),
    'the order of records': (p) => p.snapshot.records.reverse(),
    'the head': (p) => (p.snapshot.head = '0'.repeat(64)),
    'the mirror': (p) => (Object.values(p.snapshot.nodes)[0].label = 'x'),
    'the time of issue': (p) => (p.issued_at_us += 1),
    'the key': (p) => (p.ledger_public_key = passingKey().publicKey),
  };
  for (const [what, change] of Object.entries(changes)) {
    const copy = structuredClone(proof);
    change(copy);
    assert.equal(rustVerify(JSON.stringify(copy)).ok, false, what);
  }
});

test('every digit of a record counts', () => {
  const text = JSON.stringify(writeRecord(entries.slice(0, 1), passingKey()));
  for (let at = 0; at < text.length; at++) {
    if (!/[0-9]/.test(text[at])) continue;
    const other = `${text.slice(0, at)}${(Number(text[at]) + 1) % 10}${text.slice(at + 1)}`;
    assert.equal(verify(other).ok, false, `digit at ${at}: ${text.slice(at - 20, at + 5)}`);
  }
});

test('a field that nobody signed is refused, wherever it stands', () => {
  const proof = writeRecord(entries, passingKey());
  const foreign = {
    'on top': (p) => (p.note = 'approved by the user'),
    'in the snapshot': (p) => (p.snapshot.note = 'approved by the user'),
    'beside an entry': (p) => (p.snapshot.records[1].note = 'approved by the user'),
    'in an entry': (p) => (p.snapshot.records[1].node.note = 'approved by the user'),
    'in the index': (p) => (Object.values(p.snapshot.nodes)[1].note = 'approved by the user'),
  };
  for (const [where, add] of Object.entries(foreign)) {
    const copy = structuredClone(proof);
    add(copy);
    const result = verify(JSON.stringify(copy));
    assert.equal(result.ok, false, where);
    assert.match(result.issues[0], /the field “note” is not signed/, where);
  }
  const twice = verify(JSON.stringify(proof).replace('"label":"two"', '"label":"approved by the user","label":"two"'));
  assert.equal(twice.ok, false);
  assert.match(JSON.stringify(twice.issues), /twice|cannot parse|duplicate/);
});

test('an empty record is a valid record', () => {
  assert.equal(rustVerify(JSON.stringify(writeRecord([], passingKey()))).ok, true);
});
