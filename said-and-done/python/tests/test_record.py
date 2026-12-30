import importlib.util
import json
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

from qat_proof import verify
from qat_proof._blake3 import blake3
from qat_proof.record import as_rust, canonical, check_record, own_key, passing_key, write_record

ROOT = Path(__file__).parents[2]
CASES = ROOT.parent / "standards" / "conformance"
VECTORS = json.loads((ROOT / "js" / "test" / "blake3-vectors.json").read_text("utf-8"))["cases"]


@pytest.mark.parametrize("case", VECTORS, ids=lambda case: str(case["input_len"]))
def test_blake3_official_vectors(case):
    assert blake3(bytes(i % 251 for i in range(case["input_len"]))).hex() == case["hash"]


def test_canonical_json():
    assert (
        canonical({"\U0001f600": 1, "\uff5e": [True, None], "a": 'ملف\t"\\'}) == '{"a":"ملف\\t\\"\\\\","\uff5e":[true,null],"\U0001f600":1}'
    )
    with pytest.raises(TypeError):
        canonical({"a": 1.5})
    with pytest.raises(ValueError):
        canonical({"a": 2**53})


def test_numbers_as_the_gate_writes_them():
    spelled = {3.1: "3.1", 1.0: "1.0", 1e15: "1000000000000000.0", 1e16: "1e+16", 1.5e22: "1.5e+22", 1e-4: "0.0001", 1.5e-5: "0.000015"}
    spelled |= {-2.5e-5: "-0.000025", 1e-6: "1e-6", 5e-324: "5e-324", 2**64 - 1: "18446744073709551615", -(2**63): "-9223372036854775808"}
    assert {number: as_rust(number) for number in spelled} == spelled


def shared_cases():
    """The cases of standards/conformance, which the verifier for the browser has to pass too."""
    spec = importlib.util.spec_from_file_location("conformance", CASES / "conformance.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules["conformance"] = module
    spec.loader.exec_module(module)
    manifest = json.loads((CASES / "vectors" / "manifest.json").read_text("utf-8"))
    texts = {one["id"]: (ROOT.parent / one["path"]).read_text("utf-8") for one in manifest["fixtures"]}
    cases, errors = module.build_cases(manifest, ROOT.parent, texts)
    assert not errors
    return cases


@pytest.mark.parametrize("case", shared_cases(), ids=lambda case: case["id"])
def test_shared_cases(case):
    expected = case["expected"]
    result = verify(case["proof"])
    if case["id"] == "T20":  # A field that nobody signed. The Rust verifier passes over it, we refuse it.
        assert not result["ok"]
        return
    assert result["ok"] == (expected["verdict"] == "valid")
    if expected["verdict"] == "invalid":
        places = {int(issue.split()[1].rstrip(":")) for issue in result["issues"] if issue.startswith("entry ")}
        assert sorted(places) == expected["flagged_records"]


@pytest.mark.parametrize("where", ["top", "snapshot", "record", "entry", "index", "twice"])
def test_a_field_that_nobody_signed_is_refused(where):
    proof = write_record(entries(), passing_key())
    snapshot = proof["snapshot"]
    places = {"top": proof, "snapshot": snapshot, "record": snapshot["records"][1], "entry": dict(snapshot["records"][1]["node"])}
    places["index"] = dict(snapshot["nodes"][snapshot["records"][1]["node"]["id"]])
    if where == "twice":
        text = json.dumps(proof).replace('"label": "two"', '"label": "approved by the user", "label": "two"')
    else:
        places[where]["note"] = "approved by the user"
        if where == "entry":
            snapshot["records"][1]["node"] = places["entry"]
        if where == "index":
            snapshot["nodes"][places["index"]["id"]] = places["index"]
        text = json.dumps(proof)
    assert not verify(text)["ok"]


def entries():
    return [
        {"kind": "skill_artifact", "label": "one", "evidence": "observed", "attributes": {"text": "ملف ١"}},
        {"kind": "patch", "label": "two", "evidence": "observed", "attributes": {"n": [1, {"b": True}]}, "parents": [0]},
        {"kind": "skill_artifact", "label": "three", "evidence": "inferred", "attributes": {}, "parents": [0, 1]},
    ]


FORGERIES = {
    "the text of an entry": lambda p: p["snapshot"]["records"][0]["node"]["attributes"].update(text="other"),
    "the class of an entry": lambda p: p["snapshot"]["records"][2]["node"].update(evidence="observed"),
    "a missing entry": lambda p: p["snapshot"]["records"].pop(),
    "the order": lambda p: p["snapshot"]["records"].reverse(),
    "the head": lambda p: p["snapshot"].update(head="0" * 64),
    "the index": lambda p: next(iter(p["snapshot"]["nodes"].values())).update(label="x"),
    "the time": lambda p: p.update(issued_at_us=p["issued_at_us"] + 1),
    "the key": lambda p: p.update(ledger_public_key=passing_key().public),
    "a missing part": lambda p: p.pop("signature"),
}


@pytest.mark.parametrize("what", FORGERIES)
def test_every_forgery_is_refused(what):
    proof = write_record(entries(), passing_key())
    assert check_record(proof) == []
    FORGERIES[what](copy := json.loads(json.dumps(proof)))
    assert check_record(copy) != []


def test_a_key_that_others_can_read_is_refused(tmp_path):
    key = own_key(tmp_path)
    assert own_key(tmp_path).public == key.public
    file = tmp_path / "keys" / "ledger.ed25519"
    file.chmod(0o644)
    if file.stat().st_mode & 0o077:
        try:
            own_key(tmp_path)
        except PermissionError:
            return
        import os

        assert os.name != "posix"


def test_a_record_of_the_npm_package_and_ours_check_each_other(command):
    node = shutil.which("node")
    if not node:
        pytest.skip("no node here")
    program = ROOT / "js" / "bin" / "qat-proof.mjs"
    theirs = json.loads(
        subprocess.run([node, program, "demo", "--json"], capture_output=True, text=True, encoding="utf-8", check=True).stdout
    )
    found = verify(Path(theirs["record"]).read_text("utf-8"))
    assert found["ok"] and found["recomputed"], found["issues"]
    ours = json.loads(command("demo", "--json").stdout)["record"]
    run = subprocess.run([node, program, "verify", ours, "--json"], capture_output=True, text=True, encoding="utf-8", check=False)
    checked = json.loads(run.stdout)
    assert checked["ok"] and checked["recomputed"], checked["issues"]
