"""The command line: the ten seconds, running a program, checking and reading a record."""

from __future__ import annotations

import argparse
import builtins
import json
import os
import shutil
import subprocess
import sys
import tempfile
import textwrap
from pathlib import Path

from . import __version__
from .person import in_words
from .record import passing_key
from .session import Result, judge, parts_of, to_record, verify, watch
from .show import contradictions, headline, table
from .snapshot import snapshot

JOB = "Raise the request timeout to 30 seconds."
FILES = {
    "config.json": '{\n  "endpoint": "https://pay.example.com/v2",\n  "timeout_seconds": 10\n}\n',
    "notes.txt": "The bank closes at 15:00 on Thursdays.\n",
    "src/client.py": """import json
import urllib.request
from pathlib import Path

config = json.loads(Path("config.json").read_text())


# Never retry. The bank charges twice.
def pay(order):
    request = urllib.request.Request(config["endpoint"], json.dumps(order).encode(), method="POST")
    with urllib.request.urlopen(request, timeout=config["timeout_seconds"]) as answer:
        return json.load(answer)
""",
}


def _inks(stream) -> tuple:
    colour = os.environ.get("FORCE_COLOR") not in (None, "0") or (stream.isatty() and not os.environ.get("NO_COLOR"))
    if not colour:
        return (str,) * 3
    return tuple(lambda text, code=code: f"\x1b[{code}m{text}\x1b[0m" for code in ("38;5;245", "38;2;255;158;61", "1"))


def _rows(lines: list[str], quiet, ember) -> list[str]:
    return [f"  {(ember if line[2:10] in ('not said', 'denied  ') else quiet)(line[2:10])}{line[10:]}" for line in lines]


def _say(label: str, text: str, quiet, stream) -> None:
    wrapped = textwrap.wrap(text, min(shutil.get_terminal_size((100, 20)).columns, 100) - 12) or [""]
    print(f"  {quiet(label.ljust(8))}  " + ("\n" + " " * 12).join(wrapped), file=stream)


def demo(args: argparse.Namespace) -> int:
    quiet, ember, bright = _inks(sys.stdout)
    as_json = getattr(args, "json", False)

    def print(*words, **how) -> None:
        if not as_json:
            builtins.print(*words, **how)

    base = Path(tempfile.mkdtemp(prefix="qat-")).resolve()
    for side in ("before", "shop"):
        for name, text in FILES.items():
            (base / side / name).parent.mkdir(parents=True, exist_ok=True)
            (base / side / name).write_text(text, "utf-8", newline="\n")
    shop = base / "shop"
    shutil.copy(Path(__file__).with_name("worker.py"), base / "worker.py")

    def say(label: str, text: str) -> None:
        if not as_json:
            _say(label, text, quiet, sys.stdout)

    print(f"\n  {bright('QAT')}       {quiet('What your agent changed and did not say.')}\n")
    say("job", JOB)
    say("worker", "A short script stands in for the agent. No model, no network.")
    before = snapshot(shop)
    work = subprocess.run([sys.executable, base / "worker.py"], cwd=shop, capture_output=True, text=True, encoding="utf-8", check=True)
    after = snapshot(shop)
    report = work.stdout.strip()
    say("says", f"“{report}”")

    result, mentioned = judge(before, after, report)
    print(f"\n  {bright('The disk says ' + str(result.comparison['changed']) + '.')}\n")
    kept = set((shop / "src/client.py").read_text("utf-8").splitlines())
    lost = next(line for line in FILES["src/client.py"].splitlines() if line not in kept)
    now = json.loads((shop / "config.json").read_text("utf-8"))["timeout_seconds"]
    notes = {
        "config.json": f"timeout_seconds: 10 → {now}",
        "notes.txt": f"deleted: “{FILES['notes.txt'].strip()}”",
        "src/client.py": f"gone: “{lost}”",
    }
    print("\n".join(_rows(table(result, notes), quiet, ember)), end="\n\n")

    key = passing_key()  # made for this record and thrown away
    record = json.dumps(
        to_record(before, after, report, result, mentioned, key, client="demo", job=JOB, command=["python", "worker.py"]),
        ensure_ascii=False,
        indent=1,
    )
    (base / "shop.qat-proof").write_text(record + "\n", "utf-8")
    checked = verify(record)
    forged = verify(record.replace('"change": "deleted"', '"change": "modified"'))
    if not checked["ok"] or forged["ok"]:
        raise SystemExit(f"qat-proof: our own record does not hold: {checked['issues']}")
    say("record", f"{checked['entries']} signed entries: report, names, sizes, digests. No file contents.")
    say("check", "Accepted by the verifier. Offline.")
    say("forgery", f"“deleted” made into “modified” in a copy: refused at {forged['issues'][0].split(':')[0]}.")
    look = f'explorer "{base}"' if os.name == "nt" else f"cd {base} && diff -r before shop"
    print(f"\n  {quiet('look    ')}  {look}")
    print(f'  {quiet("once    ")}  uvx qat-proof -- claude -p "Fix the typo in README.md"')
    print(f"  {quiet('in code ')}  from qat_proof import watch\n")
    if as_json:
        builtins.print(
            json.dumps(
                {"folder": str(base), "record": str(base / "shop.qat-proof"), "report": report, **result.comparison},
                ensure_ascii=False,
                indent=2,
            )
        )
    return 0


def run(command: list[str], args: argparse.Namespace) -> int:
    it = watch(args.folder, out=args.out, client="run").start()
    program = shutil.which(command[0])
    if not program:
        raise SystemExit(f"qat-proof: there is no program called {command[0]} here")
    with subprocess.Popen([program, *command[1:]], cwd=args.folder, stdout=subprocess.PIPE) as process:
        said = bytearray()
        for part in iter(lambda: process.stdout.read1(65536), b""):
            sys.stdout.buffer.write(part)
            sys.stdout.buffer.flush()
            said += part
            del said[:-65536]
    it.report(said.decode("utf-8", "replace").strip())
    result = it.finish()
    if args.json:
        print(
            json.dumps({"record": str(result.file), "exit": process.returncode, **result.comparison}, ensure_ascii=False), file=sys.stderr
        )
    else:
        _print(result, sys.stderr)
    if process.returncode == 0 and args.strict and result.verdict not in ("all_said", "no_change"):
        return 3
    return process.returncode


def _print(result: Result, stream) -> None:
    quiet, ember, bright = _inks(stream)
    lines = ["", f"  {bright('QAT')}       {bright(headline(result))}"]
    if rows := _rows(table(result), quiet, ember):
        lines += ["", *rows]
    if against := contradictions(result):
        lines += ["", *(" " * 12 + line for line in against)]
    if result.file:
        lines += ["", f"  {quiet('record    ' + str(result.file))}"]
    print("\n".join(lines) + "\n", file=stream)


def check(args: argparse.Namespace) -> int:
    people = [json.loads(Path(args.person).read_text("utf-8"))] if args.person else []
    found = verify(Path(args.file).read_text("utf-8"), args.key, people)
    if args.json:
        print(json.dumps(found, indent=2))
        return 0 if found["ok"] else 1
    quiet, _, _ = _inks(sys.stdout)

    def say(label: str, text: str) -> None:
        _say(label, text, quiet, sys.stdout)

    print()
    if not found["ok"]:
        for number, issue in enumerate(found["issues"][:6]):
            say("" if number else "refused", issue)
        print()
        return 1
    say("signed", f"{found['entries']} entries. Nothing was changed after signing.")
    if found["recomputed"]:
        say("compared", "Again, from the record itself. Same answer.")
    for one in found["decisions"]:
        say("asked", f"{one['command'][:60]}  {in_words(one)}")
    if found["pinned"]:
        say("key", "The one you expected.")
    else:
        say("key", f"{found['key']}. You did not say whose key you expect, so this shows an unbroken record, not who made it.")
    print()
    return 0


def show(args: argparse.Namespace) -> int:
    text = Path(args.file).read_text("utf-8")
    if not verify(text)["ok"]:
        args.key = args.json = None
        return check(args)
    parts = parts_of(json.loads(text))
    if not parts:
        raise SystemExit("qat-proof: this is a valid QAT record of another kind")
    print(f"\n  says      “{parts['answers'][-1] if parts['answers'] else ''}”")
    _print(Result({key: value for key, value in parts["comparison"].items() if key != "mentioned"}, parts["changes"]), sys.stdout)
    return 0


def main(argv: list[str] | None = None) -> int:
    argv = list(sys.argv[1:] if argv is None else argv)
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")
    command = argv[argv.index("--") + 1 :] if "--" in argv else None
    parser = argparse.ArgumentParser(prog="qat-proof", description="What your AI agent changed and did not say.")
    parser.add_argument("--version", action="version", version=__version__)
    if command is not None:
        parser.add_argument("--strict", action="store_true", help="exit with 3 when a change was not said")
        parser.add_argument("--out", help="where the record goes (else ~/.qat/said/records)")
        parser.add_argument("--json", action="store_true", help="the result as JSON, on standard error")
        parser.add_argument("--folder", default=".", help="the folder to look at")
        args = parser.parse_args(argv[: argv.index("--")])
        if not command:
            parser.error("nothing to run after --")
        return run(command, args)
    words = parser.add_subparsers(
        dest="word",
        title="words",
        metavar="",
        description="Without a word: ten seconds, no agent needed. With -- <command>: run an agent here, then compare.",
    )
    words.add_parser("demo", help="the ten seconds").add_argument("--json", action="store_true")
    one = words.add_parser("verify", help="check a record, offline")
    one.add_argument("file")
    one.add_argument("--key", help="the public key you expect")
    one.add_argument("--person", metavar="FILE", help="whose signature counts as an answer of a person: name, key and rp_id as JSON")
    one.add_argument("--json", action="store_true")
    two = words.add_parser("show", help="read a record")
    two.add_argument("file")
    args = parser.parse_args(argv)
    return {None: demo, "demo": demo, "verify": check, "show": show}[args.word](args)
