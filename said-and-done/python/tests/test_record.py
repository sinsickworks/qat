import json
import shutil
import subprocess
from pathlib import Path

import pytest

from qat_proof import verify
from qat_proof._blake3 import blake3
from qat_proof.record import canonical, check_record, own_key, passing_key, write_record

ROOT = Path(__file__).parents[2]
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
