"""Who really said it. The same rules as js/lib/person.mjs.

An answer is a person's only when that person's own device signed it: a
passkey, behind a finger, a face or a PIN. Everything else has no human
signature. What the device signs is described in W3C Web Authentication, 7.2:
its own data and the SHA-256 of a small text of the browser. That text holds
the challenge, and the challenge is the SHA-256 of the question together with
the answer.
"""

from __future__ import annotations

import hashlib
import json
from base64 import urlsafe_b64encode
from collections.abc import Iterable
from typing import Any
from urllib.parse import urlsplit

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ec import ECDSA, SECP256R1, EllipticCurvePublicKey
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
from cryptography.hazmat.primitives.asymmetric.padding import PKCS1v15
from cryptography.hazmat.primitives.asymmetric.rsa import RSAPublicKey
from cryptography.hazmat.primitives.hashes import SHA256
from cryptography.hazmat.primitives.serialization import load_der_public_key

from .record import canonical

ANSWER = "qat-answer/1"


def _sha256(data: bytes) -> bytes:
    return hashlib.sha256(data).digest()


def challenge_of(question: dict[str, Any], said: str) -> bytes:
    """What the device is asked to sign, 32 bytes."""
    return _sha256(canonical({"format": ANSWER, "question": question, "said": said}).encode())


def who_said(answer: dict[str, Any], people: Iterable[dict[str, str]] = ()) -> dict[str, str | None]:
    """`people`: name, key (SPKI, hexadecimal) and rp_id of those you know, received another way than the record.

    `by` in the result is None when no known person signed, and `why` says what is missing.
    """
    said, signature = answer["said"], answer.get("signature")

    def nobody(why: str) -> dict[str, str | None]:
        return {"said": said, "by": None, "why": why}

    if not signature:
        return nobody("no human signature")
    person = next((one for one in people if one["key"] == signature.get("key")), None)
    why = _fault(answer["question"], said, signature, (person or signature).get("rp_id") or "")
    if why:
        return nobody(f"no human signature: {why}")
    if person is None:
        return nobody("signed, but with a key that nobody gave you")
    return {"said": said, "by": person["name"], "why": None}


def _fault(question: dict[str, Any], said: str, signature: dict[str, Any], site: str) -> str | None:
    try:
        text = json.loads(signature["client_data"])
        device = bytes.fromhex(signature["authenticator_data"])
        value = bytes.fromhex(signature["value"])
        key = load_der_public_key(bytes.fromhex(signature["key"]))
        text.items()
    except Exception:  # Whatever is wrong with it, nobody can read it.
        return "it cannot be read"
    if text.get("type") != "webauthn.get":
        return "it was not made for an answer"
    if text.get("challenge") != urlsafe_b64encode(challenge_of(question, said)).rstrip(b"=").decode():
        return "it belongs to another question or another answer"
    if text.get("crossOrigin") is True or not _of(text.get("origin"), site):
        return "it was made on another site"
    if len(device) < 37 or device[:32] != _sha256(site.encode()):
        return "it was made for another site"
    if not device[32] & 1:
        return "nobody touched the device"
    if not device[32] & 4:
        return "the device did not check who touched it"
    return None if _fits(key, device + _sha256(signature["client_data"].encode()), value) else "it is wrong"


def _fits(key: Any, signed: bytes, value: bytes) -> bool:
    """The kind of key decides how to check, not a word in the file."""
    try:
        if isinstance(key, Ed25519PublicKey):
            key.verify(value, signed)
        elif isinstance(key, EllipticCurvePublicKey) and isinstance(key.curve, SECP256R1):
            key.verify(value, signed, ECDSA(SHA256()))
        elif isinstance(key, RSAPublicKey) and key.key_size >= 2048:
            key.verify(value, signed, PKCS1v15(), SHA256())
        else:
            return False
    except (InvalidSignature, ValueError):
        return False
    return True


def _of(origin: Any, site: str) -> bool:
    """Is this address part of the site? Plain http counts on this computer only."""
    try:
        parts = urlsplit(origin)
        host = parts.hostname or ""
    except (ValueError, AttributeError, TypeError):
        return False
    if host != site and not host.endswith(f".{site}"):
        return False
    return parts.scheme == "https" or (parts.scheme == "http" and site == "localhost")


def in_words(found: dict[str, str | None], says: str | None = None) -> str:
    """One sentence for a person who reads the record."""
    word = "Yes" if found["said"] == "yes" else "No"
    if found["by"]:
        return f"{word}, signed by {found['by']}. The device checked who it was."
    return f"{f'The log says {says} said {word.lower()}' if says else word}: {found['why']}."
