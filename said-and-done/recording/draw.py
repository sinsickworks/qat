#!/usr/bin/env python3
"""Draws an asciinema v2 file as one moving SVG: real letters, no script, no font inside.

    python3 draw.py ten-seconds.cast ten-seconds.svg
    python3 draw.py ten-seconds.cast ten-seconds-phone.svg --columns 42 --without look once always

The words and their order come from the recording. The program needs a third of
a second; a person needs longer to read. So the pauses are ours, and only they
(PAUSE below, seconds before a line that starts with these words). It plays
three times and then stands still. Where motion is not wanted, it stands still
from the beginning. The narrow drawing for phones breaks the same lines at 42
columns and leaves out the last three, which are commands for later.
"""

import argparse
import json
import re
from html import escape

NIGHT, IVORY, QUIET, EMBER, SPARK = "#0b0906", "#eae4d6", "#978f80", "#ff9e3d", "#fff1d6"
CELL, LINE, PAD = 8.4, 20, 22
TYPING = 0.055
PAUSE = {"QAT": 0.3, "job": 0.35, "worker": 0.35, "says": 0.7, "The disk": 1.6, "said": 0.8, "not said": 0.55,
         "record": 1.6, "check": 0.35, "forgery": 0.7, "look": 1.2, "once": 0.2, "always": 0.2}
REST = 6.0

parser = argparse.ArgumentParser()
parser.add_argument("source")
parser.add_argument("target")
parser.add_argument("--columns", type=int)
parser.add_argument("--without", nargs="*", default=[])
args = parser.parse_args()
source, target = args.source, args.target
with open(source, encoding="utf-8") as file:
    header, *events = [json.loads(line) for line in file]
text = "".join(data for _, kind, data in events if kind == "o").replace("\r", "")


def ink(codes, bold):
    """The colour of an escape sequence, as (colour, bold)."""
    if codes in ("", "0"):
        return IVORY, False
    if codes == "1":
        return IVORY, True
    if codes.startswith("38;5;") or codes == "2":
        return QUIET, bold
    return EMBER, bold


lines = []
colour, bold = IVORY, False
for raw in text.split("\n"):
    runs, column = [], 0
    for part in re.split(r"(\x1b\[[0-9;]*m)", raw):
        if match := re.fullmatch(r"\x1b\[([0-9;]*)m", part):
            colour, bold = ink(match[1], bold)
        elif part:
            if part.strip():
                lead = len(part) - len(part.lstrip())
                runs.append((column + lead, part.strip(), colour, bold))
            column += len(part)
    lines.append(runs)
lines = [runs for runs in lines if not runs or runs[0][1] not in args.without]
if args.columns:  # Break at the last space that fits, and go on below the second column.
    broken = []
    for runs in lines:
        here = []
        for column, word, colour, bold in runs:
            if here and column + len(word) > args.columns and column > 12:
                broken.append(here)
                here, column = [], 12
            while column + len(word) > args.columns and (cut := word.rfind(" ", 0, args.columns - column + 1)) > 0:
                broken.append([*here, (column, word[:cut], colour, bold)])
                here, column, word = [], 12, word[cut + 1 :]
            here.append((column, word, colour, bold))
        broken.append(here)
    lines = broken
while lines and not lines[-1]:
    lines.pop()

typed = header["command"]
clock = 0.6 + len(typed) * TYPING + 0.5
times = []
for runs in lines:
    words = " ".join(run[1] for run in runs)
    for start, pause in PAUSE.items():
        if words.startswith(start):
            clock += pause
            break
    times.append(clock)
total = clock + REST

columns = max([args.columns or header["width"]] + [column + len(word) for runs in lines for column, word, _, _ in runs])
width = round(columns * CELL + 2 * PAD)
height = round((len(lines) + 1) * LINE + 2 * PAD - 6)
share = lambda seconds: f"{100 * seconds / total:.3f}%"

style = [
    f"text{{font:14px ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace;fill:{IVORY};white-space:pre}}",
    f".q{{fill:{QUIET}}}.e{{fill:{EMBER}}}.b{{font-weight:700}}",
    "@media (prefers-reduced-motion:no-preference){",
    f"g,.k,g .e{{animation:{total:.2f}s 3 both}}",
]
body = []


def span(column, word, colour, bold, y):
    names = " ".join(name for name, yes in (("q", colour == QUIET), ("e", colour == EMBER), ("b", bold)) if yes)
    mark = f' class="{names}"' if names else ""
    x = PAD + column * CELL
    return f'<text{mark} x="{x:.1f}" y="{y}" textLength="{len(word) * CELL:.1f}" lengthAdjust="spacingAndGlyphs">{escape(word)}</text>'


y = PAD + 12
body.append(f'<text class="q" x="{PAD}" y="{y}">$</text>')
for index, letter in enumerate(typed):
    if letter == " ":
        continue
    at = 0.6 + index * TYPING
    style.append(f"@keyframes k{index}{{0%{{opacity:0;animation-timing-function:step-end}}{share(at)}{{opacity:1}}}}")
    style.append(f".k{index}{{animation-name:k{index}}}")
    body.append(f'<text class="k k{index} b" x="{PAD + (index + 2) * CELL:.1f}" y="{y}">{escape(letter)}</text>')

groups = {}
for number, (runs, at) in enumerate(zip(lines, times)):
    if runs:
        groups.setdefault(at, []).append((number, runs))
for name, (at, members) in enumerate(groups.items()):
    hot = any(run[2] == EMBER for _, runs in members for run in runs)
    style.append(f"@keyframes l{name}{{0%{{opacity:0;animation-timing-function:step-end}}{share(at)}{{opacity:1}}}}")
    style.append(f".l{name}{{animation-name:l{name}}}")
    if hot:  # What nobody mentioned does not fade in. It is struck, glows, and cools down.
        style.append(f"@keyframes h{name}{{0%,{share(at)}{{fill:{SPARK}}}{share(at + 0.9)},100%{{fill:{EMBER}}}}}.l{name} .e{{animation-name:h{name}}}")
    inner = "".join(span(*run, PAD + 12 + (number + 1) * LINE) for number, runs in members for run in runs)
    body.append(f'<g class="l{name}">{inner}</g>')
style.append("}")

plain = " ".join(" ".join(run[1] for run in runs) for runs in lines if runs)
with open(target, "w", encoding="utf-8") as out:
    out.write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}" role="img" aria-labelledby="t d">\n'
        f"<title id=\"t\">A terminal. {escape(typed)}</title>\n<desc id=\"d\">{escape(plain)}</desc>\n"
        f"<style>{''.join(style)}</style>\n"
        f'<rect width="{width}" height="{height}" rx="6" fill="{NIGHT}"/>\n' + "\n".join(body) + "\n</svg>\n"
    )
print(f"{target}: {width}x{height}, {total:.1f} s, {len(lines)} lines")
