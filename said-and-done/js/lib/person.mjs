// Who really said it.
//
// A log says "the user refused" when a person refused. It says the same when
// another agent stopped the work. Here an answer is a person's only when that
// person's own device signed it: a passkey, on the phone or the computer,
// behind a finger, a face or a PIN. Everything else has no human signature.
//
// The device signs what WebAuthn lets it sign (W3C, Web Authentication, 7.2):
// its own data and the SHA-256 of a small text of the browser. That text holds
// the challenge, and the challenge is the SHA-256 of the question together
// with the answer. So a signature fits one answer to one question.

import crypto from 'node:crypto';
import { canonical } from './canonical.mjs';

export const ANSWER = 'qat-answer/1';
const sha256 = (data) => crypto.createHash('sha256').update(data).digest();

/** What the device is asked to sign, 32 bytes. */
export const challengeOf = (question, said) => sha256(canonical({ format: ANSWER, question, said }));

/**
 * @typedef {{name: string, key: string, rp_id: string}} Person
 *   `key` is the public key as SPKI, in hexadecimal. You received it another way than the record.
 *
 * @param {{question: object, said: 'yes' | 'no', signature: object | null}} answer
 * @param {Person[]} people whom you know
 * @returns {{said: string, by: string | null, why: string | null}} `by` is null when no known person signed
 */
export function whoSaid({ question, said, signature }, people = []) {
  const nobody = (why) => ({ said, by: null, why });
  if (!signature) return nobody('no human signature');
  const person = people.find((one) => one.key === signature.key);
  const why = fault({ question, said, signature }, person?.rp_id ?? signature.rp_id);
  if (why) return nobody(`no human signature: ${why}`);
  if (!person) return nobody('signed, but with a key that nobody gave you');
  return { said, by: person.name, why: null };
}

/** The first thing that is wrong with a signature, or null. */
function fault({ question, said, signature }, site) {
  let text;
  let device;
  let key;
  try {
    text = JSON.parse(signature.client_data);
    device = Buffer.from(signature.authenticator_data, 'hex');
    key = crypto.createPublicKey({ key: Buffer.from(signature.key, 'hex'), format: 'der', type: 'spki' });
  } catch {
    return 'it cannot be read';
  }
  if (text.type !== 'webauthn.get') return 'it was not made for an answer';
  if (text.challenge !== challengeOf(question, said).toString('base64url')) return 'it belongs to another question or another answer';
  if (text.crossOrigin === true || !of(text.origin, site)) return 'it was made on another site';
  if (device.length < 37 || !device.subarray(0, 32).equals(sha256(site))) return 'it was made for another site';
  if (!(device[32] & 1)) return 'nobody touched the device';
  if (!(device[32] & 4)) return 'the device did not check who touched it';
  const signed = Buffer.concat([device, sha256(signature.client_data)]);
  return fits(key, signed, Buffer.from(signature.value, 'hex')) ? null : 'it is wrong';
}

/** The kind of key decides how to check, not a word in the file. */
function fits(key, signed, value) {
  try {
    if (key.asymmetricKeyType === 'ed25519') return crypto.verify(null, signed, key, value);
    if (key.asymmetricKeyType === 'ec' && key.asymmetricKeyDetails.namedCurve === 'prime256v1') return crypto.verify('sha256', signed, key, value);
    if (key.asymmetricKeyType === 'rsa' && key.asymmetricKeyDetails.modulusLength >= 2048) return crypto.verify('sha256', signed, key, value);
  } catch {
    // A value of the wrong shape is a wrong signature.
  }
  return false;
}

/** Is this address part of the site? Plain http counts on this computer only. */
function of(origin, site) {
  try {
    const { protocol, hostname } = new URL(origin);
    if (hostname !== site && !hostname.endsWith(`.${site}`)) return false;
    return protocol === 'https:' || (protocol === 'http:' && site === 'localhost');
  } catch {
    return false;
  }
}

/** One sentence for a person who reads the record. */
export function inWords({ said, by, why }, { says } = {}) {
  const word = said === 'yes' ? 'Yes' : 'No';
  if (by) return `${word}, signed by ${by}. The device checked who it was.`;
  return `${says ? `The log says ${says} said ${word.toLowerCase()}` : word}: ${why}.`;
}

/** All answers of a record in one or two sentences. Empty when nobody was asked. */
export function tally(decisions) {
  if (!decisions.length) return '';
  const signed = decisions.filter(({ by }) => by);
  const names = [...new Set(signed.map(({ by }) => by))].join(' and ');
  const times = (count) => (count === 1 ? 'once' : count === 2 ? 'twice' : `${count} times`);
  const open = decisions.length - signed.length;
  if (!signed.length) return `A person was asked ${times(decisions.length)}. No answer has a human signature that you know.`;
  return `A person was asked ${times(decisions.length)}. ${names} signed ${open ? `${signed.length} of ${decisions.length}` : decisions.length === 1 ? 'the answer' : 'every answer'}.${open ? ` ${open} without a human signature.` : ''}`;
}
