#!/usr/bin/env python3
"""Builds random reports and random changes, and asks both implementations.

    python3 vectors/differential.py [number] [seed]

They have to give the same answer to the last letter. Needs node and the
Python package on the path (PYTHONPATH=python/src).
"""

import json
import random
import subprocess
import sys
from pathlib import Path

from qat_proof.compare import compare, files_mentioned

HERE = Path(__file__).parent
FOLDERS = ["", "src/", "src/lib/", "docs/", "tests/", "a b/", "مالية/", "app/[slug]/", ".github/", "node/x-y/"]
NAMES = ["config.json", "client.js", "client.json", "notes.txt", "README.md", "index.ts", "UserService.ts", "my-config.json",
         "package-lock.json", "Cargo.lock", ".env", "Dockerfile", "button.snap", "test_parser.py", "report final.xlsx",
         "التقرير.txt", "x.d.ts", "0001_init.sql", "config.json.bak", "İstanbul.txt", "Straße.md"]  # fmt: skip
WORDS = ["I", "changed", "updated", "did not touch", "never edited", "deleted", "left", "as it is", "read", "one file",
         "2 files", "three new files", "nothing else", "no changes were made", "the config", "lockfile", "tests", "docs/",
         "`src`", "*.snap", "src/**/*.ts", "all files", "all other files are unchanged", "and", "but", "except", "you should",
         "created", "commit", "pushed", "**bold**", "*x*", "http://a.b/c.html", "fs.readFile", "1.2.3", "غيّرت", "ملفًا واحدًا",
         "٣ ملفات", "ولا شيء آخر", "ما غيّرت", "sent", "issue", "\u00a0", "\n- ", "(", ")", "`", ":", ":42", "—"]  # fmt: skip
ENDS = [". ", ", ", " ", " ", " ", "\n", "; ", "? ", ".", " - "]
CALLS = ["github/create_issue", "mail/send", "db/run", "x/getUser"]


def build(dice: random.Random) -> dict:
    tree = sorted({dice.choice(FOLDERS) + dice.choice(NAMES) for _ in range(dice.randint(1, 9))})
    changes = []
    for path in tree:
        if dice.random() < 0.6:
            kind = dice.choice(["modified", "created", "deleted", "moved"])
            changes.append({"path": path, "change": kind, **({"from": dice.choice(FOLDERS) + "old-" + dice.choice(NAMES)} if kind == "moved" else {})})
    if dice.random() < 0.2:
        changes.append({"ref": dice.choice(["main", "v1", "fix-timeout", "origin/main"]), "kind": dice.choice(["branch", "tag", "remote", "head", "config"]), "change": "moved"})
    if dice.random() < 0.2:
        changes.append({"call": dice.choice(CALLS), "change": dice.choice(["answered", "failed"]), "times": 1})

    def report() -> str:
        parts = []
        for _ in range(dice.randint(0, 14)):
            piece = dice.choice(WORDS)
            if dice.random() < 0.45:
                piece = dice.choice(tree)
                if dice.random() < 0.4:
                    piece = piece.rsplit("/", 1)[-1]
                piece = dice.choice(["{}", "`{}`", "./{}", "/home/me/shop/{}", "**{}**", "{}:12", "({})", "[{0}]({0})"]).format(piece)
                if dice.random() < 0.1:
                    piece = piece.replace("/", "\\").upper()
            parts += [piece, dice.choice(ENDS)]
        return "".join(parts)

    return {"report": report() if dice.random() < 0.8 else [report(), report()], "changes": changes, "present": tree}


def main() -> int:
    number, seed = (int(value) for value in [*sys.argv[1:], "3000", "1"][:2])
    dice = random.Random(seed)
    cases = [build(dice) for _ in range(number)]
    script = (
        "import { compare, filesMentioned } from './js/lib/compare.mjs'; import fs from 'node:fs';"
        "const cases = JSON.parse(fs.readFileSync(0, 'utf8'));"
        "process.stdout.write(JSON.stringify(cases.map(({ report, changes, present }) => {"
        " const mentioned = filesMentioned(report, present); return { mentioned, result: compare(report, changes, mentioned) }; })));"
    )
    run = subprocess.run(["node", "--input-type=module", "-e", script], cwd=HERE.parent, input=json.dumps(cases), capture_output=True, text=True, encoding="utf-8", check=True)
    different = 0
    verdicts: dict[str, int] = {}
    for case, theirs in zip(cases, json.loads(run.stdout)):
        mentioned = files_mentioned(case["report"], case["present"])
        ours = {"mentioned": mentioned, "result": compare(case["report"], case["changes"], mentioned)}
        verdicts[ours["result"]["verdict"]] = verdicts.get(ours["result"]["verdict"], 0) + 1
        if ours != theirs:
            different += 1
            if different <= 3:
                print(json.dumps({"case": case, "python": ours, "javascript": theirs}, ensure_ascii=False, indent=1))
    print(f"{number} random reports, seed {seed}: {different} different. {verdicts}")
    return 1 if different else 0


if __name__ == "__main__":
    raise SystemExit(main())
