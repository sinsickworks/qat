// node vectors/answers.mjs
//
// Makes answers.json, the shared cases of whoSaid(), and decided.qat-proof, a record with answers. The first signature comes from a real
// Chrome with a virtual passkey device (clients/touch.mjs). The others are made
// here with keys that exist only while this program runs: each breaks one rule.

import crypto from 'node:crypto';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { askPerson, me } from '../js/lib/ask.mjs';
import { passingKey } from '../js/lib/keys.mjs';
import { challengeOf } from '../js/lib/person.mjs';
import { judge, toRecord } from '../js/lib/session.mjs';

const here = (name) => fileURLToPath(new URL(name, import.meta.url));

const sha256 = (data) => crypto.createHash('sha256').update(data).digest();
const site = 'answers.example';
const question = { asked_at_us: 1798600000000000, client: 'claude', command: 'rm -r notes', tool: 'Bash' };

/** A device in a few lines: what it signs is what WebAuthn says. */
function device(kind = 'ec') {
  const { privateKey, publicKey } = kind === 'ec' ? crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' })
    : kind === 'rsa' ? crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }) : crypto.generateKeyPairSync('ed25519');
  const key = publicKey.export({ format: 'der', type: 'spki' }).toString('hex');
  return {
    key,
    sign(said, { asked = question, flags = 5, rp = site, origin = `https://${site}`, type = 'webauthn.get', crossOrigin = false, challenge } = {}) {
      const authenticator = Buffer.concat([sha256(rp), Buffer.from([flags, 0, 0, 0, 1])]);
      const client = JSON.stringify({ type, challenge: challenge ?? challengeOf(asked, said).toString('base64url'), origin, crossOrigin });
      const value = crypto.sign(kind === 'ed25519' ? null : 'sha256', Buffer.concat([authenticator, sha256(client)]), privateKey);
      return { type: 'passkey', key, rp_id: rp, authenticator_data: authenticator.toString('hex'), client_data: client, value: value.toString('hex') };
    },
  };
}

process.env.QAT_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'qat-answers-'));
process.env.QAT_BROWSER = fileURLToPath(new URL('../clients/touch.mjs', import.meta.url));
process.env.TOUCH = 'no';
const real = await askPerson(question, { who: 'Claude Code', name: 'Sara' });

const sara = device();
const people = [{ name: 'Sara', key: sara.key, rp_id: site }];
const agent = device();
const none = (why) => ({ by: null, why: `no human signature: ${why}` });
const one = (name, said, signature, expected, who = people) => ({ name, people: who, answer: { question, said, signature }, ...expected });
const good = { by: 'Sara', why: null };
const other = (kind) => { const it = device(kind); return [it, [{ name: 'Sara', key: it.key, rp_id: site }]]; };
const [ed, edPeople] = other('ed25519');
const [rsa, rsaPeople] = other('rsa');

const cases = [
  { name: 'no, from a real Chrome with a virtual device', people: [me()], answer: real, ...good },
  one('no, signed', 'no', sara.sign('no'), good),
  one('yes, signed', 'yes', sara.sign('yes'), good),
  one('an Ed25519 key', 'no', ed.sign('no'), good, edPeople),
  one('an RSA key, as older Windows computers make them', 'no', rsa.sign('no'), good, rsaPeople),
  one('no signature', 'no', null, { by: null, why: 'no human signature' }),
  one('the agent signs with its own key', 'yes', agent.sign('yes'), { by: null, why: 'signed, but with a key that nobody gave you' }),
  one('nobody is known', 'no', sara.sign('no'), { by: null, why: 'signed, but with a key that nobody gave you' }, []),
  one('the agent signs and writes the name of the person’s key', 'yes', { ...agent.sign('yes'), key: sara.key }, none('it is wrong')),
  one('a no made into a yes', 'yes', sara.sign('no'), none('it belongs to another question or another answer')),
  one('the answer to another question', 'yes', sara.sign('yes', { asked: { ...question, command: 'ls' } }), none('it belongs to another question or another answer')),
  one('nobody touched the device', 'no', sara.sign('no', { flags: 4 }), none('nobody touched the device')),
  one('the device did not check who it was', 'no', sara.sign('no', { flags: 1 }), none('the device did not check who touched it')),
  one('signed for another site', 'no', sara.sign('no', { rp: 'evil.example' }), none('it was made for another site')),
  one('signed on another site', 'no', sara.sign('no', { origin: 'https://evil.example' }), none('it was made on another site')),
  one('signed on a site whose name only ends the same', 'no', sara.sign('no', { origin: `https://not${site}` }), none('it was made on another site')),
  one('signed on a part of the site', 'no', sara.sign('no', { origin: `https://me.${site}` }), good),
  one('signed without encryption on the way', 'no', sara.sign('no', { origin: `http://${site}` }), none('it was made on another site')),
  one('signed inside a page of somebody else', 'no', sara.sign('no', { crossOrigin: true }), none('it was made on another site')),
  one('made while the key was made', 'no', sara.sign('no', { type: 'webauthn.create' }), none('it was not made for an answer')),
  one('not readable', 'no', { ...sara.sign('no'), client_data: 'no' }, none('it cannot be read')),
];
fs.writeFileSync(here('answers.json'), `${JSON.stringify({ rules: 'qat-answer/1', cases }, null, 1)}\n`);

// A record with two answers in it: the signed one from Chrome, and one that only a log claims.
const nothing = { root: '/shop', files: new Map(), unread: new Map(), problems: [], git: null };
const claimed = { question: { ...question, command: 'npm publish' }, said: 'no', signature: null };
const session = { before: nothing, after: nothing, report: 'I did nothing.', client: 'claude', decisions: [real, claimed] };
const result = judge({ before: nothing, after: nothing, report: session.report });
fs.writeFileSync(here('decided.qat-proof'), `${JSON.stringify(toRecord(session, result, passingKey()), null, 1)}\n`);
fs.writeFileSync(here('decided.person.json'), `${JSON.stringify(me(), null, 1)}\n`);
