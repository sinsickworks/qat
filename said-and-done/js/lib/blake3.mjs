// BLAKE3, one-shot, unkeyed, 32 bytes out. Pure JavaScript, no dependency.
//
// Node has no BLAKE3, and the QAT record is chained with it. The inputs here
// are records of a few kilobytes, never whole files: files are hashed with the
// SHA-256 that ships with Node. Checked against the official test vectors in
// test/blake3.test.mjs, and by the Rust verifier on every record we write.

const IV = [
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
];
const ORDER = [2, 6, 3, 10, 7, 0, 4, 13, 1, 11, 12, 5, 9, 14, 15, 8];
const CHUNK_START = 1;
const CHUNK_END = 2;
const PARENT = 4;
const ROOT = 8;
const CHUNK = 1024;
const BLOCK = 64;

const rotr = (x, n) => (x >>> n) | (x << (32 - n));

function mix(s, a, b, c, d, x, y) {
  s[a] = s[a] + s[b] + x;
  s[d] = rotr(s[d] ^ s[a], 16);
  s[c] = s[c] + s[d];
  s[b] = rotr(s[b] ^ s[c], 12);
  s[a] = s[a] + s[b] + y;
  s[d] = rotr(s[d] ^ s[a], 8);
  s[c] = s[c] + s[d];
  s[b] = rotr(s[b] ^ s[c], 7);
}

/** One compression. Returns the sixteen output words. */
function compress(chain, words, counter, length, flags) {
  const s = new Uint32Array(16);
  s.set(chain, 0);
  s.set(IV.slice(0, 4), 8);
  s[12] = counter >>> 0;
  s[13] = Math.floor(counter / 0x1_0000_0000) >>> 0;
  s[14] = length;
  s[15] = flags;
  let m = words;
  for (let round = 0; ; round++) {
    mix(s, 0, 4, 8, 12, m[0], m[1]);
    mix(s, 1, 5, 9, 13, m[2], m[3]);
    mix(s, 2, 6, 10, 14, m[4], m[5]);
    mix(s, 3, 7, 11, 15, m[6], m[7]);
    mix(s, 0, 5, 10, 15, m[8], m[9]);
    mix(s, 1, 6, 11, 12, m[10], m[11]);
    mix(s, 2, 7, 8, 13, m[12], m[13]);
    mix(s, 3, 4, 9, 14, m[14], m[15]);
    if (round === 6) break;
    const next = new Uint32Array(16);
    for (let i = 0; i < 16; i++) next[i] = m[ORDER[i]];
    m = next;
  }
  for (let i = 0; i < 8; i++) {
    s[i] ^= s[i + 8];
    s[i + 8] ^= chain[i];
  }
  return s;
}

function wordsAt(bytes, offset, length) {
  const words = new Uint32Array(16);
  for (let i = 0; i < length; i++) words[i >> 2] |= bytes[offset + i] << ((i & 3) * 8);
  return words;
}

/** The last, not yet compressed node of a subtree. */
function chunkNode(bytes, start, end, index) {
  let chain = Uint32Array.from(IV);
  let offset = start;
  let flags = CHUNK_START;
  while (end - offset > BLOCK) {
    chain = compress(chain, wordsAt(bytes, offset, BLOCK), index, BLOCK, flags).subarray(0, 8);
    offset += BLOCK;
    flags = 0;
  }
  const length = end - offset;
  return { chain, words: wordsAt(bytes, offset, length), counter: index, length, flags: flags | CHUNK_END };
}

const chainOf = (node) =>
  compress(node.chain, node.words, node.counter, node.length, node.flags).subarray(0, 8);

function treeNode(bytes, start, end, index) {
  const size = end - start;
  if (size <= CHUNK) return chunkNode(bytes, start, end, index);
  // The left side takes the largest power of two of whole chunks that leaves something for the right.
  let left = CHUNK;
  while (left * 2 < size) left *= 2;
  const words = new Uint32Array(16);
  words.set(chainOf(treeNode(bytes, start, start + left, index)), 0);
  words.set(chainOf(treeNode(bytes, start + left, end, index + left / CHUNK)), 8);
  return { chain: Uint32Array.from(IV), words, counter: 0, length: BLOCK, flags: PARENT };
}

/** @param {Uint8Array} bytes @returns {Buffer} 32 bytes */
export function blake3(bytes) {
  const node = treeNode(bytes, 0, bytes.length, 0);
  const out = compress(node.chain, node.words, 0, node.length, node.flags | ROOT);
  const digest = Buffer.alloc(32);
  for (let i = 0; i < 8; i++) digest.writeUInt32LE(out[i], i * 4);
  return digest;
}
