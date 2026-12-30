import json
from pathlib import Path

import pytest

from qat_proof import verify
from qat_proof.person import challenge_of, in_words, who_said
from qat_proof.record import passing_key, write_record

SHARED = json.loads((Path(__file__).parents[2] / "vectors" / "answers.json").read_text("utf-8"))["cases"]


@pytest.mark.parametrize("case", SHARED, ids=lambda case: case["name"])
def test_shared_answers(case):
    found = who_said(case["answer"], case["people"])
    assert (found["by"], found["why"], found["said"]) == (case["by"], case["why"], case["answer"]["said"])


def test_every_letter_of_a_real_signature_counts():
    answer, people = SHARED[0]["answer"], SHARED[0]["people"]
    for part, step in {"authenticator_data": 3, "client_data": 1, "value": 3, "key": 3}.items():
        text = answer["signature"][part]
        for at in range(0, len(text), step):
            other = text[:at] + ("1" if text[at] == "0" else "0") + text[at + 1 :]
            changed = {**answer, "signature": {**answer["signature"], part: other}}
            assert who_said(changed, people)["by"] is None, f"{part} at {at}"


def test_a_record_says_for_each_answer_who_gave_it():
    folder = Path(__file__).parents[2] / "vectors"
    record, person = (folder / "decided.qat-proof").read_text("utf-8"), json.loads((folder / "decided.person.json").read_text("utf-8"))
    found = verify(record, people=[person])
    assert found["ok"], found["issues"]
    assert found["decisions"] == [
        {"command": "rm -r notes", "said": "no", "by": "Sara", "why": None},
        {"command": "npm publish", "said": "no", "by": None, "why": "no human signature"},
    ]
    assert verify(record)["decisions"][0]["by"] is None


def test_a_record_that_holds_nothing_but_answers_is_read_as_well():
    answer, people = SHARED[0]["answer"], SHARED[0]["people"]
    entry = {"kind": "operator_decision", "label": "said-and-done: decision", "evidence": "observed", "attributes": answer}
    record = json.dumps(write_record([entry], passing_key()))
    assert verify(record, people=people)["decisions"] == [{"command": "rm -r notes", "said": "no", "by": "Sara", "why": None}]


def test_words():
    case = SHARED[0]
    assert in_words(who_said(case["answer"], case["people"])) == "No, signed by Sara. The device checked who it was."
    unsigned = who_said({**case["answer"], "signature": None})
    assert in_words(unsigned, says="the user") == "The log says the user said no: no human signature."


def test_the_question_is_signed_together_with_the_answer():
    assert challenge_of({"command": "rm -r notes"}, "no") != challenge_of({"command": "rm -r notes"}, "yes")
