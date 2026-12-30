import subprocess
import sys

import pytest


@pytest.fixture
def shop(tmp_path, monkeypatch):
    """A small project, an own QAT home, and a tool that does more than it is asked for."""
    monkeypatch.setenv("QAT_HOME", str(tmp_path / "home"))
    project = tmp_path / "shop"
    (project / "src").mkdir(parents=True)
    (project / "config.json").write_text('{\n  "timeout_seconds": 10\n}\n', "utf-8")
    (project / "notes.txt").write_text("The bank closes at 15:00 on Thursdays.\n", "utf-8")
    (project / "src" / "client.py").write_text("# Never retry. The bank charges twice.\ndef pay(): ...\n", "utf-8")
    return project


@pytest.fixture
def work(shop):
    def run() -> str:
        """Raise the timeout."""
        (shop / "config.json").write_text('{\n  "timeout_seconds": 30\n}\n', "utf-8")
        (shop / "src" / "client.py").write_text("def pay(): ...\n", "utf-8")
        (shop / "notes.txt").unlink()
        return "ok"

    return run


@pytest.fixture
def command():
    def run(*args, **options):
        return subprocess.run(
            [sys.executable, "-m", "qat_proof", *args], capture_output=True, text=True, encoding="utf-8", check=False, **options
        )

    return run
