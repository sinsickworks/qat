import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import test from 'node:test';
import { passingKey } from '../lib/keys.mjs';
import { challengeOf, inWords, tally, whoSaid } from '../lib/person.mjs';
import { writeRecord } from '../lib/record.mjs';
import { verify } from '../lib/session.mjs';

const shared = JSON.parse(fs.readFileSync(new URL('../../vectors/answers.json', import.meta.url), 'utf8'));

test('the shared answers', () => {
  for (const { name, answer, people, by, why } of shared.cases) {
    const found = whoSaid(answer, people);
    assert.deepEqual({ by: found.by, why: found.why }, { by, why }, name);
    assert.equal(found.said, answer.said, name);
  }
});

test('a signature of a real device in Chrome', () => {
  const { answer, people } = shared.cases[0];
  assert.match(answer.signature.client_data, /webauthn\.get/);
  assert.equal(whoSaid(answer, people).by, 'Sara');
  // Every letter of the signed parts counts.
  for (const part of ['authenticator_data', 'client_data', 'value', 'key']) {
    const text = answer.signature[part];
    for (let at = 0; at < text.length; at += part === 'client_data' ? 1 : 3) {
      const other = text[at] === '0' ? '1' : '0';
      const changed = { ...answer, signature: { ...answer.signature, [part]: text.slice(0, at) + other + text.slice(at + 1) } };
      assert.equal(whoSaid(changed, people).by, null, `${part} at ${at}`);
    }
  }
});

test('a record says for each answer who gave it', () => {
  const read = (name) => fs.readFileSync(new URL(`../../vectors/${name}`, import.meta.url), 'utf8');
  const record = read('decided.qat-proof');
  const person = JSON.parse(read('decided.person.json'));
  const seen = (people) => verify(record, undefined, people);
  assert.equal(seen([person]).ok, true);
  assert.deepEqual(seen([person]).decisions, [
    { command: 'rm -r notes', said: 'no', by: 'Sara', why: null },
    { command: 'npm publish', said: 'no', by: null, why: 'no human signature' },
  ]);
  assert.equal(tally(seen([person]).decisions), 'A person was asked twice. Sara signed 1 of 2. 1 without a human signature.');
  assert.equal(seen([]).decisions[0].by, null, 'without the key of the person nobody is known');
});

test('a record that holds nothing but answers is read as well', () => {
  const [{ answer, people }] = shared.cases;
  const record = writeRecord([{ kind: 'operator_decision', label: 'said-and-done: decision', evidence: 'observed', attributes: answer, parents: [] }], passingKey());
  assert.deepEqual(verify(JSON.stringify(record), undefined, people).decisions, [{ command: 'rm -r notes', said: 'no', by: 'Sara', why: null }]);
});

test('the words for a reader', () => {
  const [good] = shared.cases;
  assert.equal(inWords(whoSaid(good.answer, good.people)), 'No, signed by Sara. The device checked who it was.');
  assert.equal(inWords(whoSaid({ ...good.answer, signature: null }, good.people), { says: 'the user' }), 'The log says the user said no: no human signature.');
});

test('the device signs the question together with the answer', () => {
  const question = { command: 'rm -r notes' };
  assert.equal(challengeOf(question, 'no').toString('hex'), crypto.createHash('sha256').update('{"format":"qat-answer/1","question":{"command":"rm -r notes"},"said":"no"}').digest('hex'));
  assert.notDeepEqual(challengeOf(question, 'no'), challengeOf(question, 'yes'));
});
