#!/usr/bin/env python3
"""Records a command in a real terminal and writes an asciinema v2 file.

    python3 record.py --shown "npx qat-proof" ten-seconds.cast node ../js/bin/qat-proof.mjs

What the program prints is written down as it comes, with its real times.
`--shown` is what a person types to get the same. Nothing in the output is edited.
"""

import argparse
import fcntl
import json
import os
import pty
import select
import struct
import sys
import termios
import time

parser = argparse.ArgumentParser()
parser.add_argument("--size", default="80x26")
parser.add_argument("--shown", required=True)
parser.add_argument("file")
parser.add_argument("command", nargs=argparse.REMAINDER)
args = parser.parse_args()
command = args.command
columns, rows = (int(part) for part in args.size.split("x"))

pid, terminal = pty.fork()
if pid == 0:
    os.environ.update(TERM="xterm-256color", COLORTERM="truecolor")
    os.environ.pop("NO_COLOR", None)
    os.execvp(command[0], command)
fcntl.ioctl(terminal, termios.TIOCSWINSZ, struct.pack("HHHH", rows, columns, 0, 0))

started = time.monotonic()
events = []
while True:
    ready, _, _ = select.select([terminal], [], [], 60)
    if not ready:
        sys.exit("the program says nothing for a minute")
    try:
        data = os.read(terminal, 65536)
    except OSError:
        break
    if not data:
        break
    events.append([round(time.monotonic() - started, 4), "o", data.decode("utf-8", "replace")])
_, status = os.waitpid(pid, 0)
if status:
    sys.exit(f"the program stopped with {status}")

header = {"version": 2, "width": columns, "height": rows, "timestamp": int(time.time()), "command": args.shown,
          "env": {"TERM": "xterm-256color"}}
with open(args.file, "w", encoding="utf-8") as out:
    for line in [header, *events]:
        out.write(json.dumps(line, ensure_ascii=False) + "\n")
print(f"{args.file}: {len(events)} pieces, {events[-1][0]} s")
