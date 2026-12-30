// The signing key. Same file, same format and same rules as the Rust ledger
// (crates/qat-ledger/src/keys.rs), so both programs sign with one identity:
//   $QAT_HOME/keys/ledger.ed25519, by default ~/.qat/keys/ledger.ed25519

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const FORMAT = 'qat-ledger-key/1';
const PKCS8 = Buffer.from('302e020100300506032b657004220420', 'hex');

export const qatHome = () => process.env.QAT_HOME || path.join(os.homedir(), '.qat');
export const keyFile = (home = qatHome()) => path.join(home, 'keys', 'ledger.ed25519');

function fromSeed(seed) {
  const secret = crypto.createPrivateKey({ key: Buffer.concat([PKCS8, seed]), format: 'der', type: 'pkcs8' });
  const spki = crypto.createPublicKey(secret).export({ format: 'der', type: 'spki' });
  return {
    publicKey: spki.subarray(-32).toString('hex'),
    sign: (digest) => crypto.sign(null, digest, secret).toString('hex'),
  };
}

/** A key that lives as long as this process and is never written down. */
export const passingKey = () => fromSeed(crypto.randomBytes(32));

/** The key of this computer. Made on first use, readable by its owner only. */
export function ownKey(home = qatHome()) {
  const file = keyFile(home);
  try {
    return readKey(file);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const seed = crypto.randomBytes(32);
  const key = fromSeed(seed);
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const text = JSON.stringify(
    {
      format: FORMAT,
      algorithm: 'ed25519',
      secret_key: seed.toString('hex'),
      public_key: key.publicKey,
      created_at_us: Date.now() * 1000,
    },
    null,
    2,
  );
  try {
    fs.writeFileSync(file, `${text}\n`, { mode: 0o600, flag: 'wx' });
  } catch (error) {
    // Another process was faster. Its key is the key.
    if (error.code === 'EEXIST') return readKey(file);
    throw error;
  }
  return key;
}

function readKey(file) {
  const text = fs.readFileSync(file, 'utf8');
  if (process.platform !== 'win32') {
    const mode = fs.statSync(file).mode & 0o777;
    if (mode & 0o077) {
      throw new Error(`${file} can be read by others (mode ${mode.toString(8)}). Run: chmod 600 "${file}"`);
    }
  }
  const stored = JSON.parse(text);
  if (stored.format !== FORMAT || stored.algorithm !== 'ed25519') {
    throw new Error(`${file} is not a QAT key file`);
  }
  const key = fromSeed(Buffer.from(stored.secret_key.trim(), 'hex'));
  if (key.publicKey !== stored.public_key.trim().toLowerCase()) {
    throw new Error(`${file}: the public key does not belong to the secret key`);
  }
  return key;
}
