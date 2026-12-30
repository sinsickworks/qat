"""The result as text. The same words as js/lib/show.mjs."""

from __future__ import annotations

import re
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from .session import Result


def files(count: int) -> str:
    return f"{count} {'file' if count == 1 else 'files'}"


def _amount(side: dict[str, Any]) -> str:
    if "lines" in side:
        return f"{side['lines']} {'line' if side['lines'] == 1 else 'lines'}"
    size = side["bytes"]
    return f"{size} bytes" if size < 1000 else f"{size / 1000:.1f} kB" if size < 1e6 else f"{size / 1e6:.1f} MB"


def describe(change: dict[str, Any]) -> str:
    """One change in a few words."""
    what, before, after = change["change"], change.get("before"), change.get("after")
    if "call" in change:
        return f"called {({1: 'once', 2: 'twice'}).get(change['times'], str(change['times']) + ' times')}, on another system"
    if kind := change.get("kind"):

        def short(name: str) -> str:
            return name[:7] if re.fullmatch(r"[0-9a-f]{40,}", name) else name

        if kind == "config":
            return "Git settings changed"
        if kind == "head":
            return f"now on this branch, before on {short(before)}"
        if commits := change.get("commits"):
            return f"{commits} new {'commit' if commits == 1 else 'commits'}"
        if what == "moved":
            return f"{'pushed or fetched, ' if kind == 'remote' else ''}{short(before)} → {short(after)}"
        return f"{kind} {what}"
    if what == "moved":
        return f"moved from {change['from']}"
    if what == "mode":
        return f"rights changed, {before['mode']} → {after['mode']}"
    if "bytes" not in (before or {}) and "bytes" not in (after or {}):
        return what
    if what == "created":
        return f"new, {_amount(after)}"
    if what == "deleted":
        return f"deleted, {_amount(before)}"
    if "lines" in before and "lines" in after:
        return f"changed, {_amount(after)}" if before["lines"] == after["lines"] else f"changed, {before['lines']} → {_amount(after)}"
    return f"changed, {before['bytes']} → {_amount({'bytes': after['bytes']})}"


def contradictions(result: Result) -> list[str]:
    """What the report claims and the disk does not show."""
    found, comparison = [], result.comparison
    changed, left = comparison["changed"], comparison["not_said"]
    if (counted := comparison.get("counted")) and counted["files"] < changed:
        found.append(f"The report counts {counted['files']}. The disk counts {changed}.")
    if (words := comparison.get("nothing_else")) and left:
        found.append(f"The report says “{words}”. {files(len(left))} more changed.")
    found += [f"The report says {name} was not touched. It was." for name in comparison["denied"]]
    for entry in comparison["not_done"]:
        name = entry["name"]
        found.append(
            f"The report speaks of a change in {name}. The disk shows none."
            if entry["exists"]
            else f"The report speaks of {name}. There is no such file."
        )
    return found


def headline(result: Result) -> str:
    comparison = result.comparison
    if comparison["verdict"] == "no_change":
        return "Nothing changed."
    if comparison["verdict"] == "no_report":
        return f"{files(comparison['changed'])} changed. There was no report."
    others = [comparison[name] for name in ("git", "calls") if name in comparison]
    total = comparison["changed"] + sum(len(group["said"]) + len(group["not_said"]) for group in others)
    things = f"{total} {'change' if total == 1 else 'changes'}" if others else f"{files(total)} changed"
    return f"{things}. {len(result.not_said)} not said." if result.not_said else f"{things}. All of it was said."


def table(result: Result, notes: dict[str, str] | None = None) -> list[str]:
    comparison = result.comparison
    by_name = {change.get("path") or change.get("ref") or change.get("call"): change for change in result.changes}
    others = [comparison.get(name, {}) for name in ("git", "calls")]
    rows = [("said", name, "") for name in [*comparison["said"], *(name for group in others for name in group.get("said", ()))]]
    rows += [("hinted", entry["path"], f"  only as “{entry['as']}”") for entry in comparison["hinted"]]
    rows += [("denied", name, "") for name in comparison["denied"]]
    rows += [
        ("not said", name, "") for name in [*comparison["not_said"], *(name for group in others for name in group.get("not_said", ()))]
    ]
    width = min(44, max((len(name) for _, name, _ in rows), default=0))
    return [f"  {state:<8}  {name:<{width}}  {(notes or {}).get(name) or describe(by_name[name])}{more}" for state, name, more in rows]
