"""BLAKE3, one-shot, unkeyed, 32 bytes out. Pure Python.

Python has no BLAKE3, and the QAT record is chained with it. The inputs are
records of a few kilobytes, never whole files. Checked against the official test
vectors in tests/test_record.py.
"""

from __future__ import annotations

import struct

_IV = (0x6A09E667, 0xBB67AE85, 0x3C6EF372, 0xA54FF53A, 0x510E527F, 0x9B05688C, 0x1F83D9AB, 0x5BE0CD19)
_ORDER = (2, 6, 3, 10, 7, 0, 4, 13, 1, 11, 12, 5, 9, 14, 15, 8)
_MIX = ((0, 4, 8, 12), (1, 5, 9, 13), (2, 6, 10, 14), (3, 7, 11, 15), (0, 5, 10, 15), (1, 6, 11, 12), (2, 7, 8, 13), (3, 4, 9, 14))
_CHUNK_START, _CHUNK_END, _PARENT, _ROOT = 1, 2, 4, 8
_CHUNK, _BLOCK, _MASK = 1024, 64, 0xFFFFFFFF

_Node = tuple  # chain, words, counter, length, flags: the last, not yet compressed block of a subtree


def _compress(chain: tuple, words: tuple, counter: int, length: int, flags: int) -> tuple:
    s = [*chain, *_IV[:4], counter & _MASK, counter >> 32, length, flags]
    m = words
    for turn in range(7):
        for i, (a, b, c, d) in enumerate(_MIX):
            for first, turn_d, turn_b in ((m[2 * i], 16, 12), (m[2 * i + 1], 8, 7)):
                s[a] = (s[a] + s[b] + first) & _MASK
                x = s[d] ^ s[a]
                s[d] = (x >> turn_d | x << (32 - turn_d)) & _MASK
                s[c] = (s[c] + s[d]) & _MASK
                x = s[b] ^ s[c]
                s[b] = (x >> turn_b | x << (32 - turn_b)) & _MASK
        if turn < 6:
            m = tuple(m[i] for i in _ORDER)
    return tuple(s[i] ^ s[i + 8] for i in range(8))


def _words(block: bytes) -> tuple:
    return struct.unpack("<16I", block.ljust(_BLOCK, b"\0"))


def _node(data: bytes, index: int) -> _Node:
    if len(data) <= _CHUNK:
        chain, flags, at = _IV, _CHUNK_START, 0
        while len(data) - at > _BLOCK:
            chain = _compress(chain, _words(data[at : at + _BLOCK]), index, _BLOCK, flags)
            at, flags = at + _BLOCK, 0
        return chain, _words(data[at:]), index, len(data) - at, flags | _CHUNK_END
    # The left side takes the largest power of two of whole chunks that leaves something for the right.
    left = _CHUNK
    while left * 2 < len(data):
        left *= 2
    pair = _compress(*_node(data[:left], index)) + _compress(*_node(data[left:], index + left // _CHUNK))
    return _IV, pair, 0, _BLOCK, _PARENT


def blake3(data: bytes) -> bytes:
    chain, words, _, length, flags = _node(data, 0)
    return struct.pack("<8I", *_compress(chain, words, 0, length, flags | _ROOT))
