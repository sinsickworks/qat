"""The shared cases: the same file that the JavaScript version is tested with."""

import json
from pathlib import Path

import pytest

from qat_proof.compare import RULES, compare, files_mentioned

SUITE = json.loads((Path(__file__).parents[2] / "vectors" / "cases.json").read_text("utf-8"))


def change(text: str) -> dict:
    if text.startswith("call:"):
        return {"call": text[5:], "change": "answered", "times": 1}
    if text.startswith("git:"):
        _, kind, ref = text.split(":")
        return {"ref": ref, "kind": kind, "change": "moved"}
    if " > " in text:
        source, path = text.split(" > ")
        return {"path": path, "from": source, "change": "moved"}
    if text[0] in "+-":
        return {"path": text[1:], "change": "created" if text[0] == "+" else "deleted"}
    return {"path": text, "change": "modified"}


def test_rules_version():
    assert SUITE["rules"] == RULES


@pytest.mark.parametrize("case", SUITE["cases"], ids=lambda case: case["id"])
def test_case(case):
    changes = [change(text) for text in case["changes"]]
    present = [*case.get("present", []), *(entry[key] for entry in changes for key in ("path", "from") if key in entry)]
    result = compare(case["report"], changes, files_mentioned(case["report"], dict.fromkeys(present)))
    assert {key: result.get(key) for key in case["expect"]} == case["expect"]
    assert not [key for key in case.get("absent", []) if key in result]
