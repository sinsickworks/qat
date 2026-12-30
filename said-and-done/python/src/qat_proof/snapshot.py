"""What is in a folder: one entry per file, with the SHA-256 of its content.

Reads files, never writes any. Follows no links. Some folders are listed but not
read (see UNREAD). The same rules as js/lib/snapshot.mjs.
"""

from __future__ import annotations

import hashlib
import os
import re
import stat
import subprocess
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from .record import qat_home

UNREAD = {
    "node_modules",
    "bower_components",
    ".venv",
    "venv",
    ".tox",
    ".nox",
    "__pycache__",
    ".pytest_cache",
    ".mypy_cache",
    ".ruff_cache",
    ".hypothesis",
    ".next",
    ".nuxt",
    ".svelte-kit",
    ".turbo",
    ".parcel-cache",
    ".gradle",
    ".terraform",
    ".dart_tool",
    "Pods",
    "DerivedData",
    ".cache",
    ".pnpm-store",
    ".hg",
    ".svn",
    ".jj",
}
TOO_LARGE = 64 * 1024 * 1024
POSIX = os.name == "posix"


@dataclass(frozen=True)
class Entry:
    size: int
    mode: int
    mark: tuple[int, ...]  # size, change time and file number: when it is the same, the content is not read again
    sha256: str | None
    lines: int | None = None
    link: bool = False

    def side(self) -> dict[str, Any]:
        out: dict[str, Any] = {"bytes": self.size}
        if self.lines is not None:
            out["lines"] = self.lines
        if POSIX:
            out["mode"] = f"{self.mode:04o}"
        return {**out, "sha256": self.sha256}


@dataclass
class Snapshot:
    root: Path
    files: dict[str, Entry] = field(default_factory=dict)
    unread: dict[str, list[str]] = field(default_factory=dict)
    problems: list[str] = field(default_factory=list)
    git: dict[str, Any] | None = None


def snapshot(root: str | Path, known: Snapshot | None = None, look: tuple[str, ...] = (), skip: tuple[str, ...] = ()) -> Snapshot:
    """`known` is an earlier snapshot of the same folder: files with the same mark are not read again."""
    root = Path(root).resolve()
    snap = Snapshot(root)
    earlier = known.files if known else {}
    ours = qat_home().resolve()
    folders = [""]
    while folders:
        folder = folders.pop()
        try:
            entries = list(os.scandir(root / folder))
        except OSError as error:
            snap.problems.append(f"{folder or '.'}: {error.strerror}")
            continue
        for entry in entries:
            relative = f"{folder}/{entry.name}" if folder else entry.name
            if entry.name == ".git" or entry.name in skip or relative in skip:
                continue
            if entry.is_dir(follow_symlinks=False):
                if root / relative == ours:
                    continue  # our own notes
                build = entry.name == "target" and (root / relative / "CACHEDIR.TAG").exists()
                if entry.name not in look and (entry.name in UNREAD or build):
                    snap.unread[relative] = _names_in(root / relative)
                else:
                    folders.append(relative)
            elif entry.is_file(follow_symlinks=False) or entry.is_symlink():
                try:
                    snap.files[relative] = _read(root / relative, earlier.get(relative))
                except FileNotFoundError:
                    pass
                except OSError as error:
                    snap.problems.append(f"{relative}: {error.strerror}")
    snap.git = _git_state(root)
    return snap


def _read(file: Path, before: Entry | None) -> Entry:
    info = os.lstat(file)
    mode = stat.S_IMODE(info.st_mode) if POSIX else 0
    mark = (info.st_size, info.st_ctime_ns, info.st_mtime_ns, info.st_ino)
    # Windows gives Python no time of the last change of the entry itself. There every file is read again.
    if POSIX and before and before.mark == mark and before.mode == mode:
        return before
    if stat.S_ISLNK(info.st_mode):
        return Entry(info.st_size, mode, mark, hashlib.sha256(os.fsencode(os.readlink(file))).hexdigest(), link=True)
    if info.st_size > TOO_LARGE:
        return Entry(info.st_size, mode, mark, None)
    data = file.read_bytes()
    lines = None if b"\0" in data[:8192] else data.count(b"\n") + (data[-1:] not in (b"", b"\n"))
    return Entry(len(data), mode, mark, hashlib.sha256(data).hexdigest(), lines)


def _names_in(folder: Path) -> list[str]:
    names = []
    try:
        for entry in os.scandir(folder):
            if entry.name.startswith("@") and entry.is_dir():
                names += [f"{entry.name}/{inner}" for inner in os.listdir(entry.path)]
            else:
                names.append(entry.name)
    except OSError:
        return []
    return sorted(names)


# ---------------------------------------------------------------- Git


def _bytes(file: Path) -> bytes | None:
    try:
        return file.read_bytes()
    except OSError:
        return None


def _text(file: Path) -> str:
    return (_bytes(file) or b"").decode("utf-8", "replace")


def _git_state(root: Path) -> dict[str, Any] | None:
    """Branches, tags, HEAD, settings and hooks of the repository this folder belongs to. Reads `.git`, runs nothing."""
    home = None
    for folder in (root, *root.parents):
        if (candidate := folder / ".git").is_dir():
            home = candidate
        elif candidate.is_file() and (pointer := re.search(r"^gitdir: (.+)$", _text(candidate), re.M)):
            home = (folder / pointer[1].strip()).resolve()
        if home:
            break
    if not home:
        return None
    common = _text(home / "commondir").strip()
    shared = (home / common).resolve() if common else home
    refs: dict[str, str] = {}

    def add(line: str) -> None:
        if match := re.fullmatch(r"([0-9a-f]{40,64}) (refs/\S+)", line.strip()):
            refs[match[2]] = match[1]

    if (shared / "reftable").exists():
        run = subprocess.run(
            ["git", "for-each-ref", "--format=%(objectname) %(refname)"], cwd=root, capture_output=True, text=True, check=False
        )
        for line in run.stdout.splitlines():
            add(line)
    else:
        for line in _text(shared / "packed-refs").splitlines():
            add(line)
        for file in sorted((shared / "refs").rglob("*")):
            if file.is_file():
                add(f"{_text(file).strip()} {file.relative_to(shared).as_posix()}")
    hooks = {
        name: hashlib.sha256(data).hexdigest()
        for name in _names_in(shared / "hooks")
        if not name.endswith(".sample") and (data := _bytes(shared / "hooks" / name))
    }
    config = _bytes(shared / "config")
    return {
        "head": _text(home / "HEAD").strip(),
        "refs": refs,
        "config": hashlib.sha256(config).hexdigest() if config else None,
        "hooks": hooks,
    }


# ---------------------------------------------------------------- the difference


def difference(before: Snapshot, after: Snapshot) -> list[dict[str, Any]]:
    """Everything that is different, sorted by path."""
    changes, gone = [], {}
    for file, old in before.files.items():
        now = after.files.get(file)
        if now is None:
            gone[file] = old
        elif now is not old:
            content = old.mark != now.mark if None in (old.sha256, now.sha256) else old.sha256 != now.sha256
            if content or old.link != now.link:
                changes.append({"path": file, "change": "modified", "before": old.side(), "after": now.side()})
            elif old.mode != now.mode:
                changes.append({"path": file, "change": "mode", "before": old.side(), "after": now.side()})
    for file, now in after.files.items():
        if file in before.files:
            continue
        # The same content under another name is a move, when only one file fits.
        sources = [name for name, old in gone.items() if old.sha256 is not None and old.sha256 == now.sha256] if now.size else []
        if len(sources) == 1:
            changes.append(
                {"path": file, "from": sources[0], "change": "moved", "before": gone.pop(sources[0]).side(), "after": now.side()}
            )
        else:
            changes.append({"path": file, "change": "created", "after": now.side()})
    changes += [{"path": file, "change": "deleted", "before": old.side()} for file, old in gone.items()]
    return sorted(changes, key=lambda change: change["path"].encode("utf-16-be", "surrogatepass")) + _git_difference(before, after)


def _git_difference(before: Snapshot, after: Snapshot) -> list[dict[str, Any]]:
    if not before.git or not after.git:
        return []
    changes: list[dict[str, Any]] = []
    old_refs, new_refs = before.git["refs"], after.git["refs"]
    for ref in {**old_refs, **new_refs}:
        old, now = old_refs.get(ref), new_refs.get(ref)
        _, group, *rest = ref.split("/")
        kind = {"heads": "branch", "remotes": "remote", "tags": "tag", "stash": "stash"}.get(group)
        if old == now or not kind:
            continue
        entry = {"ref": "/".join(rest) or group, "kind": kind, "change": ("moved" if now else "deleted") if old else "created"}
        if old:
            entry["before"] = old
        if now:
            entry["after"] = now
        if old and now and kind == "branch":
            run = subprocess.run(
                ["git", "rev-list", "--count", f"{old}..{now}"], cwd=after.root, capture_output=True, text=True, check=False
            )
            if run.returncode == 0:
                entry["commits"] = int(run.stdout)
        changes.append(entry)
    head, new_head = before.git["head"], after.git["head"]
    if head != new_head and new_head.startswith("ref: "):
        old_name, name = (text.removeprefix("ref: refs/heads/") for text in (head, new_head))
        changes.append({"ref": name, "kind": "head", "change": "switched", "before": old_name, "after": name})
    if before.git["config"] != after.git["config"]:
        changes.append(
            {"ref": ".git/config", "kind": "config", "change": "modified", "before": before.git["config"], "after": after.git["config"]}
        )
    for name in {**before.git["hooks"], **after.git["hooks"]}:
        old, now = before.git["hooks"].get(name), after.git["hooks"].get(name)
        if old != now:
            entry = {"path": f".git/hooks/{name}", "change": ("modified" if now else "deleted") if old else "created"}
            changes.append({**entry, **({"before": {"sha256": old}} if old else {}), **({"after": {"sha256": now}} if now else {})})
    return sorted(changes, key=lambda change: change.get("ref") or change["path"])


def installed(before: Snapshot, after: Snapshot) -> list[dict[str, Any]]:
    """What was added to, or removed from, the folders that are not read."""
    result = []
    for folder in sorted({**before.unread, **after.unread}):
        old, now = set(before.unread.get(folder, ())), set(after.unread.get(folder, ()))
        if old != now:
            result.append({"folder": folder, "added": sorted(now - old), "removed": sorted(old - now)})
    return result
