import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import test from 'node:test';
import { challengeOf, inWords, whoSaid } from '../lib/person.mjs';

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
