import json
import os
import sys

from qat_proof import watch


def test_the_ten_seconds(command):
    run = command()
    assert run.returncode == 0, run.stderr
    assert "The disk says 3." in run.stdout
    assert "not said  notes.txt      deleted: “The bank closes at 15:00 on Thursdays.”" in run.stdout
    assert "not said  src/client.py  gone: “# Never retry. The bank charges twice.”" in run.stdout
    assert "refused at entry 4" in run.stdout
    assert [line for line in run.stdout.splitlines() if len(line) > 80 and "look" not in line] == []


def test_runs_a_program_and_compares(shop, tmp_path, command):
    script = tmp_path / "work.py"
    script.write_text("open('new.txt','w').write('x\\n'); open('config.json','a').write('\\n'); print('I updated config.json.')", "utf-8")
    record = tmp_path / "x.qat-proof"
    run = command("--out", str(record), "--strict", "--", sys.executable, str(script), cwd=shop)
    assert run.returncode == 3
    assert run.stdout.strip() == "I updated config.json."
    assert "2 files changed. 1 not said." in run.stderr
    assert "not said  new.txt      new, 1 line" in run.stderr
    assert command("verify", str(record)).returncode == 0
    assert "I updated config.json." in command("show", str(record)).stdout
    record.write_text(record.read_text("utf-8").replace("new.txt", "old.txt"), "utf-8")
    assert command("verify", str(record)).returncode == 1


def test_watch_in_a_program(shop, work):
    with watch(shop) as it:
        work()
        it.report("Done. I changed one file: config.json.")
    assert it.result.said == ["config.json"]
    assert it.result.not_said == ["notes.txt", "src/client.py"]
    assert json.loads(it.result.file.read_text("utf-8"))["format"] == "qat-sijill/1"


def test_a_change_of_the_same_length_with_the_old_time(shop):
    file = shop / "notes.txt"
    info = file.stat()
    with watch(shop) as it:
        file.write_text(file.read_text("utf-8").replace("15:00", "16:00"), "utf-8")
        os.utime(file, ns=(info.st_atime_ns, info.st_mtime_ns))
        it.report("Nothing to do.")
    assert it.result.not_said == ["notes.txt"]
