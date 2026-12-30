"""Writes and checks a `.qat-proof`, format qat-sijill/1.

The format is described in docs/QAT_PROOF_SPEC.md. This is a second
implementation: records written here are accepted by the Rust verifier, and
`verify` accepts and refuses what the Rust verifier does.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import secrets
import stat
import time
from collections.abc import Callable, Sequence
from pathlib import Path
from typing import Any

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey, Ed25519PublicKey
from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat

from ._blake3 import blake3

FORMAT = "qat-sijill/1"
FIRST = "0" * 64
KINDS = {
    "host",
    "service",
    "binary",
    "symbol",
    "vulnerability",
    "exploit_chain",
    "patch",
    "decoy_node",
    "syscall_event",
    "skill_artifact",
    "operator_decision",
}
_HASH = re.compile(r"[0-9a-f]{64}")
_LONE = re.compile("[\ud800-\udfff]")


def _whole(value: int | float) -> str:
    """The numbers we write: whole, and small enough for every reader."""
    if isinstance(value, float):
        raise TypeError("a record cannot hold float")
    if abs(value) >= 2**53:
        raise ValueError(f"a record holds whole numbers below 2^53 only, not {value}")
    return str(value)


def as_rust(value: int | float) -> str:
    """The numbers we read. The gate writes fractions and 64-bit numbers too, in the spelling of Rust."""
    if isinstance(value, int) and -(2**63) <= value < 2**64:
        return str(value)
    mantissa, _, power = repr(float(value)).partition("e")
    if not power:
        return mantissa
    if int(power) == -5:  # Python goes over to powers of ten one place earlier than Rust.
        return re.sub(r"^(-?)", r"\g<1>0.0000", mantissa.replace(".", ""))
    return f"{mantissa}e{int(power):+d}"


def canonical(value: Any, number: Callable[[int | float], str] = _whole) -> str:
    """Canonical JSON: UTF-8, no white space, keys sorted by code point."""
    if value is None or isinstance(value, bool):
        return {None: "null", True: "true", False: "false"}[value]
    if isinstance(value, str):
        return json.dumps(_LONE.sub("\ufffd", value), ensure_ascii=False)
    if isinstance(value, (int, float)):
        return number(value)
    if isinstance(value, dict):
        return "{" + ",".join(f"{canonical(key)}:{canonical(value[key], number)}" for key in sorted(value)) + "}"
    if isinstance(value, (list, tuple)):
        return "[" + ",".join(canonical(item, number) for item in value) + "]"
    raise TypeError(f"a record cannot hold {type(value).__name__}")


# ---------------------------------------------------------------- the key


class Key:
    def __init__(self, seed: bytes):
        self._secret = Ed25519PrivateKey.from_private_bytes(seed)
        self.public = self._secret.public_key().public_bytes(Encoding.Raw, PublicFormat.Raw).hex()

    def sign(self, digest: bytes) -> str:
        return self._secret.sign(digest).hex()

    def __repr__(self) -> str:
        return f"Key({self.public[:12]}…)"


def qat_home() -> Path:
    return Path(os.environ.get("QAT_HOME") or Path.home() / ".qat")


def passing_key() -> Key:
    """A key that lives as long as this process and is never written down."""
    return Key(secrets.token_bytes(32))


def own_key(home: Path | None = None) -> Key:
    """The key of this computer: the same file that the Rust ledger and the npm package use. Made on first use."""
    file = (home or qat_home()) / "keys" / "ledger.ed25519"
    if not file.exists():
        seed = secrets.token_bytes(32)
        key = Key(seed)
        file.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        text = json.dumps(
            {
                "format": "qat-ledger-key/1",
                "algorithm": "ed25519",
                "secret_key": seed.hex(),
                "public_key": key.public,
                "created_at_us": time.time_ns() // 1000,
            },
            indent=2,
        )
        try:
            with os.fdopen(os.open(file, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w", encoding="utf-8") as out:
                out.write(text + "\n")
            return key
        except FileExistsError:
            pass  # another process was faster, its key is the key
    if os.name == "posix" and (mode := stat.S_IMODE(file.stat().st_mode)) & 0o077:
        raise PermissionError(f"{file} can be read by others (mode {mode:o}). Run: chmod 600 '{file}'")
    stored = json.loads(file.read_text("utf-8"))
    if stored.get("format") != "qat-ledger-key/1" or stored.get("algorithm") != "ed25519":
        raise ValueError(f"{file} is not a QAT key file")
    key = Key(bytes.fromhex(stored["secret_key"].strip()))
    if key.public != stored["public_key"].strip().lower():
        raise ValueError(f"{file}: the public key does not belong to the secret key")
    return key


# ---------------------------------------------------------------- writing


def write_record(entries: Sequence[dict[str, Any]], key: Key) -> dict[str, Any]:
    """`entries` have kind, label, evidence, attributes and, as positions in the list, parents."""
    records: list[dict[str, Any]] = []
    previous, clock = FIRST, 0
    for number, entry in enumerate(entries, 1):
        clock = max(clock, time.time_ns() // 1000)
        body = {
            "attributes": entry["attributes"],
            "created_at_us": clock,
            "evidence": entry["evidence"],
            "kind": entry["kind"],
            "label": entry["label"],
            "parents": [records[position]["node"]["id"] for position in entry.get("parents", ())],
            "public_key": key.public,
            "sequence": number,
        }
        text = canonical({**body, "prev_hash": previous, "record_type": "node", "version": 1}).encode()
        digest = blake3(text)
        node = {
            "id": digest.hex(),
            **body,
            "blake3": digest.hex(),
            "sha256": hashlib.sha256(text).hexdigest(),
            "signature": key.sign(digest),
        }
        records.append({"record_type": "node", "prev_hash": previous, "node": node})
        previous = node["id"]
    now = max(clock, time.time_ns() // 1000)
    nodes = {record["node"]["id"]: record["node"] for record in records}
    payload = {
        "format": FORMAT,
        "issued_at_us": now,
        "ledger_public_key": key.public,
        "snapshot": {"as_of_us": now, "head": previous if records else "", "records": records, "nodes": nodes, "edges": {}},
    }
    digest = blake3(canonical(payload).encode())
    return {**payload, "bundle_hash": digest.hex(), "signature": key.sign(digest)}


# ---------------------------------------------------------------- checking


def _signed(public: str, digest: bytes, signature: str) -> bool:
    try:
        Ed25519PublicKey.from_public_bytes(bytes.fromhex(public)).verify(bytes.fromhex(signature), digest)
    except (InvalidSignature, ValueError, TypeError):
        return False
    return True


def read_record(text: str) -> Any:
    """JSON, but a name that stands twice in one object is an error. Other readers keep the last one and say nothing."""

    def once(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
        found = dict(pairs)
        if len(found) != len(pairs):
            names = [name for name, _ in pairs]
            raise ValueError(f"the field “{next(name for name in names if names.count(name) > 1)}” is there twice")
        return found

    return json.loads(text, object_pairs_hook=once)


def check_record(proof: Any) -> list[str]:
    """What is wrong with a record. An empty list means that nothing was changed after signing."""
    try:
        return _check(proof)
    except (KeyError, TypeError, ValueError, AttributeError) as error:
        return [f"this is not a QAT record: {type(error).__name__}: {error}"]


def _check(proof: dict[str, Any]) -> list[str]:
    issues = []
    fields = {"format", "issued_at_us", "ledger_public_key", "snapshot", "bundle_hash", "signature"}
    if missing := fields - proof.keys():
        return [f"this is not a QAT record: {', '.join(sorted(missing))} missing"]
    issues += [f"the field “{name}” is not signed" for name in sorted(proof.keys() - fields)]
    public, snapshot = proof["ledger_public_key"], proof["snapshot"]
    if proof["format"] != FORMAT:
        issues.append(f"unexpected format {proof['format']!r}")
    if not _HASH.fullmatch(public):
        issues.append("the public key is not 64 hexadecimal letters")
    previous, last_time = FIRST, None
    mirrors: dict[str, dict[str, Any]] = {"node": {}, "edge": {}}
    for number, record in enumerate(snapshot["records"], 1):
        kind = record["record_type"]
        entry = record[kind]

        def bad(what: str, position: int = number) -> None:
            issues.append(f"entry {position}: {what}")

        if entry["sequence"] != number:
            bad(f"has the number {entry['sequence']}")
        if entry["id"] in mirrors["node"] or entry["id"] in mirrors["edge"]:
            bad("is there twice")
        if entry["blake3"] != entry["id"]:
            bad("its two digests differ")
        if record["prev_hash"] != previous:
            bad("does not follow the entry before it")
        if entry["public_key"] != public:
            bad("was signed with another key")
        if last_time is not None and entry["created_at_us"] < last_time:
            bad("is older than the entry before it")
        names = ["created_at_us", "evidence", "public_key", "sequence"]
        names += ["attributes", "kind", "label", "parents"] if kind == "node" else ["from", "relation", "to"]
        text = canonical(
            {**{name: entry[name] for name in names}, "prev_hash": record["prev_hash"], "record_type": kind, "version": 1},
            as_rust,
        ).encode()
        digest = blake3(text)
        if digest.hex() != entry["blake3"] or hashlib.sha256(text).hexdigest() != entry["sha256"]:
            bad("is not what was signed")
        elif not _signed(entry["public_key"], digest, entry["signature"]):
            bad("the signature is wrong")
        if entry["evidence"] not in ("observed", "inferred") or (kind == "node" and entry["kind"] not in KINDS):
            bad("is of an unknown kind")
        needed = entry["parents"] if kind == "node" else [entry["from"], entry["to"]]
        if any(name not in mirrors["node"] for name in needed) or (kind == "node" and len(set(needed)) != len(needed)):
            bad("points to an entry that is not before it")
        mirrors[kind][entry["id"]] = entry
        previous, last_time = entry["id"], entry["created_at_us"]
    if snapshot["nodes"] != mirrors["node"] or snapshot["edges"] != mirrors["edge"]:
        issues.append("the index does not match the entries")
    if snapshot["head"] != (previous if snapshot["records"] else ""):
        issues.append("the head is not the last entry")
    if last_time is not None and snapshot["as_of_us"] < last_time:
        issues.append("the record is dated before its last entry")
    payload = canonical({name: proof[name] for name in ("format", "issued_at_us", "ledger_public_key", "snapshot")}, as_rust).encode()
    digest = blake3(payload)
    if digest.hex() != proof["bundle_hash"]:
        issues.append("the whole is not what was signed")
    elif not _signed(public, digest, proof["signature"]):
        issues.append("the signature of the whole is wrong")
    return issues
