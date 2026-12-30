"""One comparison, start to finish: two snapshots and a report become a signed record."""

from __future__ import annotations

import hashlib
import json
import os
import re
import secrets
import time
from collections.abc import Sequence
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from . import __version__
from .compare import RULES, compare, files_mentioned
from .person import who_said
from .record import Key, canonical, check_record, own_key, qat_home, read_record, write_record
from .show import contradictions, headline, table
from .snapshot import Snapshot, difference, installed, snapshot

_LABEL = "said-and-done: "


@dataclass
class Result:
    """What was said, what was done, and the record of both."""

    comparison: dict[str, Any]
    changes: list[dict[str, Any]]
    installed: list[dict[str, Any]] = field(default_factory=list)
    file: Path | None = None

    @property
    def said(self) -> list[str]:
        return [*self.comparison["said"], *self._group("said"), *(entry["path"] for entry in self.comparison["hinted"])]

    @property
    def not_said(self) -> list[str]:
        """Everything that changed and that the report leaves out, or denies."""
        return [*self.comparison["not_said"], *self.comparison["denied"], *self._group("not_said")]

    @property
    def verdict(self) -> str:
        return self.comparison["verdict"]

    def _group(self, name: str) -> list[str]:
        return [*self.comparison.get("git", {}).get(name, ()), *self.comparison.get("calls", {}).get(name, ())]

    def question(self) -> str | None:
        """What to ask an agent whose report is not complete. None when it is."""
        if not self.not_said:
            return None
        rows = [line.strip().split("  ", 1)[1].strip() for line in table(self) if line.strip().startswith(("not said", "denied"))]
        return "\n".join(
            [
                "Your report leaves out changes that are on the disk:",
                *(f"- {re.sub(r'  +', ': ', row)}" for row in rows),
                "Tell the user about them in one or two sentences. If you did not mean to make one of them, say so. "
                "Change nothing while you do this.",
            ]
        )

    def __str__(self) -> str:
        rows = [headline(self), *table(self), *(f"  {line}" for line in contradictions(self))]
        return "\n".join([*rows, f"  record: {self.file}"] if self.file else rows)


def judge(before: Snapshot, after: Snapshot, report: str | Sequence[str]) -> tuple[Result, list[dict[str, Any]]]:
    changes = difference(before, after)
    mentioned = files_mentioned(report, {**before.files, **after.files})
    return Result(compare(report, changes, mentioned), changes, installed(before, after)), mentioned


def tree_hash(snap: Snapshot) -> str:
    """The output of `sha256sum` for every file, sorted by path, hashed once more. Anyone can compute it without us."""
    rows = sorted((file.encode("utf-8", "replace"), entry.sha256) for file, entry in snap.files.items() if entry.sha256 and not entry.link)
    return hashlib.sha256(b"".join(digest.encode() + b"  " + file + b"\n" for file, digest in rows)).hexdigest()


def to_record(
    before: Snapshot,
    after: Snapshot,
    report: str | Sequence[str],
    result: Result,
    mentioned: list[dict[str, Any]],
    key: Key,
    *,
    client: str,
    job: str | None = None,
    command: Sequence[str] | None = None,
) -> dict[str, Any]:
    answers = [part for part in ([report] if isinstance(report, str) else report) if part]
    start: dict[str, Any] = {
        "schema": RULES,
        "program": f"qat-proof {__version__} (Python)",
        "client": client,
        "folder": before.root.name,
        "files": len(before.files),
        "tree": tree_hash(before),
    }
    if job:
        start["job"] = job
    if command:  # The arguments can hold a password. The record keeps the program and a digest of the rest.
        start |= {"command": os.path.basename(command[0]), "command_sha256": hashlib.sha256("\0".join(command).encode()).hexdigest()}
    end: dict[str, Any] = {"files": len(after.files), "tree": tree_hash(after), "not_read": list(after.unread), "problems": after.problems}
    if result.installed:
        end["installed"] = [{"folder": x["folder"], "added": len(x["added"]), "removed": len(x["removed"])} for x in result.installed]
    count = len(result.changes)
    observed = {"kind": "skill_artifact", "evidence": "observed"}
    return write_record(
        [
            {**observed, "label": f"{_LABEL}start", "attributes": start},
            {**observed, "label": f"{_LABEL}report", "attributes": {"answers": answers}, "parents": [0]},
            *({**observed, "kind": "patch", "label": f"{_LABEL}change", "attributes": change, "parents": [0]} for change in result.changes),
            {**observed, "label": f"{_LABEL}end", "attributes": end, "parents": [0]},
            {
                "kind": "skill_artifact",
                "label": f"{_LABEL}comparison",
                "evidence": "inferred",
                "attributes": {**result.comparison, "mentioned": mentioned},
                "parents": range(1, count + 3),
            },
        ],
        key,
    )


def parts_of(proof: dict[str, Any]) -> dict[str, Any] | None:
    """The parts of a said-and-done record, or None when it is a QAT record of another kind."""
    nodes = [record["node"] for record in proof["snapshot"]["records"] if record["record_type"] == "node"]
    found: dict[str, list[dict[str, Any]]] = {}
    for node in nodes:
        if node["label"].startswith(_LABEL):
            found.setdefault(node["label"].removeprefix(_LABEL), []).append(node["attributes"])
    if not all(name in found for name in ("start", "report", "end", "comparison")):
        return None
    one = {name: found[name][0] for name in ("start", "report", "end", "comparison")}
    return {**one, "answers": one["report"]["answers"], "changes": found.get("change", [])}


def decisions_of(proof: dict[str, Any]) -> list[dict[str, Any]]:
    """The questions to a person in a record and the answers, in their order. Any record can hold them."""
    nodes = [record["node"] for record in proof["snapshot"]["records"] if record["record_type"] == "node"]
    return [node["attributes"] for node in nodes if node["label"] == f"{_LABEL}decision"]


def verify(text: str, public_key: str | None = None, people: Sequence[dict[str, str]] = ()) -> dict[str, Any]:
    """Checks a record in two steps: signatures and digests, then the comparison once more from the record itself.

    `decisions` in the result says who gave each answer: one of the `people` you know, or nobody.
    """
    try:
        proof = read_record(text)
    except ValueError as error:
        nothing = {"entries": 0, "key": None, "pinned": None, "recomputed": None, "decisions": []}
        return {"ok": False, "issues": [f"this is not a QAT record: {error}"], **nothing}
    issues = check_record(proof)
    found: dict[str, Any] = {"issues": issues, "pinned": None, "recomputed": None, "entries": 0, "key": None, "decisions": []}
    if not issues:
        found |= {"entries": len(proof["snapshot"]["records"]), "key": proof["ledger_public_key"]}
        if public_key:
            found["pinned"] = public_key.strip().lower() == proof["ledger_public_key"]
            if not found["pinned"]:
                issues.append("signed by another key than the one you gave")
        found["decisions"] = [{"command": one["question"]["command"], **who_said(one, people)} for one in decisions_of(proof)]
        parts = parts_of(proof)
        if parts and parts["start"].get("schema") == RULES:
            recorded = dict(parts["comparison"])
            mentioned = recorded.pop("mentioned")
            found["recomputed"] = canonical(compare(parts["answers"], parts["changes"], mentioned)) == canonical(recorded)
            if not found["recomputed"]:
                issues.append("the comparison in the record is not what the rules give for this report and these changes")
    return {"ok": not issues, **found}


# ---------------------------------------------------------------- for programs


def record_file(root: Path) -> Path:
    folder = qat_home() / "said" / "records"
    folder.mkdir(parents=True, exist_ok=True, mode=0o700)
    name = re.sub(r"[^\w.-]+", "-", root.name) or "root"
    return folder / f"{name}-{time.strftime('%Y-%m-%dT%H%M')}-{secrets.token_hex(2)}.qat-proof"


class watch:
    """Looks at a folder before and after an agent worked in it.

    with watch("my/project") as it:
        answer = agent.run("…")
        it.report(answer)
    print(it.result)            # what changed, and what the answer leaves out
    it.result.not_said          # ["notes.txt", "src/client.js"]
    """

    def __init__(
        self,
        folder: str | Path = ".",
        *,
        key: Key | None = None,
        out: str | Path | None = None,
        client: str = "python",
        job: str | None = None,
    ):
        self.folder, self.client, self.job = Path(folder), client, job
        self._key, self._out = key, out
        self._before: Snapshot | None = None
        self.answers: list[str] = []
        self.result: Result | None = None

    def start(self) -> watch:
        self._before = snapshot(self.folder)
        self.answers, self.result = [], None
        return self

    def report(self, text: Any) -> None:
        """What the agent said. Call it again for a second answer."""
        self.answers.append(text if isinstance(text, str) else str(text))

    def compare(self) -> Result:
        """The comparison up to now. Nothing is written."""
        if self._before is None:
            raise RuntimeError("start() comes first")
        self._after = snapshot(self.folder, known=self._before)
        result, self._mentioned = judge(self._before, self._after, self.answers)
        return result

    def finish(self) -> Result:
        """The comparison, and its signed record."""
        result = self.compare()
        proof = to_record(
            self._before, self._after, self.answers, result, self._mentioned, self._key or own_key(), client=self.client, job=self.job
        )
        result.file = Path(self._out) if self._out else record_file(self._before.root)
        result.file.write_text(json.dumps(proof, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        self.result = result
        return result

    def __enter__(self) -> watch:
        return self.start()

    def __exit__(self, kind: Any, *_: Any) -> None:
        self.finish()
