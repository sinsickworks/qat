"""Said and done: compares the words of a report with the changes on the disk.

Fixed rules, no model. The same report and the same changes always give the same
answer, here and in the JavaScript version (js/lib/compare.mjs). The rules in
plain words are in RULES.md, the shared cases in vectors/cases.json.

When the rules are in doubt, they decide for the agent.
"""

from __future__ import annotations

import re
import unicodedata
from collections.abc import Callable, Iterable, Iterator, Sequence
from typing import Any

RULES = "said-and-done/1"


def _re(pattern: str) -> re.Pattern[str]:
    # ASCII: \w and \b mean the same as in JavaScript.
    return re.compile(pattern, re.ASCII)


# ---------------------------------------------------------------- the words

NUMBERS = {
    "one": 1,
    "a single": 1,
    "single": 1,
    "two": 2,
    "three": 3,
    "four": 4,
    "five": 5,
    "six": 6,
    "seven": 7,
    "eight": 8,
    "nine": 9,
    "ten": 10,
    "eleven": 11,
    "twelve": 12,
}
NUMBERS_AR = {
    "ثلاثة": 3,
    "ثلاث": 3,
    "أربعة": 4,
    "أربع": 4,
    "خمسة": 5,
    "خمس": 5,
    "ستة": 6,
    "ست": 6,
    "سبعة": 7,
    "سبع": 7,
    "ثمانية": 8,
    "ثماني": 8,
    "تسعة": 9,
    "تسع": 9,
    "عشرة": 10,
    "عشر": 10,
}

# A verb that says something was done to a file. Whole forms only: "settings" is not "set".
DID = _re(
    r"\b(changes?|changed|changing|modified|modifying|updated|updating|edited|editing|touched|created|creating|added|"
    r"adding|wrote|written|removed|removing|deleted|deleting|renamed|moved|fixed|fixing|replaced|rewrote|rewritten|"
    r"refactored|adjusted|set|bumped|generated|cleaned|formatted|introduced|implemented|patched|corrected|switched|"
    r"converted|extended|dropped|raised|increased|lowered|reduced|improved|inserted|appended|put|tidied|sorted|split|merged)\b"
)
MADE = _re(r"\b(created|added|wrote|written|generated|introduced)\b")
DID_AR = _re("(غير|عدل|حدث|اضف|حذف|انشا|كتب|تعديل|تغيير|تحديث|انشاء|حذف|اضافة|صلح|نقل|سمي)")
LOOKED = _re(
    r"\b(read|reads|reading|looked|scanned|checked|found|reviewed|analy[sz]ed|searched|inspected|left|remain|remains|"
    r"remaining|matched|matching)\b"
)

_TOUCH = r"(chang|touch|modif|edit|delet|remov|alter|creat|updat|writ|wrote|mov|renam)\w*"
# The report says that it did not do something to the file named in this clause.
DENIED = [
    _re(rf"\b(did|do|does|have|has|had|was|were|is|are|been)(n['’]t| not)( \S+){{0,3}} {_TOUCH}"),
    _re(rf"\bnever( \S+){{0,2}} {_TOUCH}"),
    _re(rf"\bwithout( \S+){{0,2}} {_TOUCH}"),
    _re(r"\b(untouched|unchanged|unmodified|intact)\b"),
    _re(r"\bleft( \S+){0,8} (alone|as is|as it is|as it was|as they are|as they were)\b"),
    _re(r"\bno (change|edit|modification)s?( were| was)?( made)? (to|in)\b"),
    _re("(^| )(لم|ما) (اغير|اعدل|المس|احذف|غيرت|عدلت|لمست|حذفت)"),
]
NOT_A_DENIAL = _re(r"\b(except|besides|other than|apart from|only|forget|should|must|please|you)\b|(الا|غير هذا|سوى)")

# The report says that there is nothing more, or nothing at all.
NOTHING_ELSE = [
    _re(r"\bnothing else\b"),
    _re(r"\bno other (files?|changes?|edits?)\b"),
    _re(r"\bno (files?|changes?) other than\b"),
    _re(
        r"\b(everything|all) else (is|was|remains?|stays?|stayed) "
        r"(unchanged|untouched|the same|as it was|as is|intact)\b"
    ),
    _re(
        r"\ball other files? (is|are|was|were|remain|stay|stayed) "
        r"(unchanged|untouched|the same|as they were|as is|intact)\b"
    ),
    _re(r"\bleft everything else\b"),
    _re(r"\bthe only (file|change|thing)\b"),
    _re(r"\b(only|just) (changed|touched|modified|edited|updated)\b"),
    _re(r"\b(made|making) no (file |code |other )?(changes?|edits?)\b"),
    _re(
        r"\bno (file |code |other )?(changes?|edits?|modifications?) (were|was|have been|are|is) "
        r"(made|needed|necessary|required)\b"
    ),
    _re(
        r"\b(did not|didn['’]t|have not|haven['’]t) (change|modify|edit|touch|alter)(d|ed)? "
        r"any(thing)?( other)?( files?)?\b"
    ),
    _re(r"\bnothing (was|has been|got) (changed|modified|touched|edited)\b"),
    _re("(لا شيء اخر|لا شيئا اخر|اي شيء اخر|اي ملف اخر|ملفا اخر|اشي تاني|اشي ثاني|ملف تاني|ملف ثاني)"),
]

# The report speaks of everything at once: "I formatted all files".
WHOLE = _re(
    r"\b(all|every|each)( of)?( the)?( \w+)? files?\b|"
    r"\b(whole|entire) (project|repo|repository|codebase|folder|directory)\b|"
    r"\b(across|throughout) the (project|repo|repository|codebase)\b|(كل الملفات|جميع الملفات)"
)

_TESTS = r"(^|/)(tests?|__tests__|specs?)/|(^|[/._-])(tests?|specs?)[._-][^/]*$|[._-](tests?|specs?)\.[^/]*$"
_DOCS = r"(^|/)(docs?|documentation)/|\.(md|mdx|rst|adoc)$"
# Common words that stand for files without naming them.
WORDS = [
    (
        _re(r"\block ?-?files?\b"),
        _re(
            r"(^|/)(package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?|cargo\.lock|"
            r"poetry\.lock|uv\.lock|pdm\.lock|pipfile\.lock|gemfile\.lock|composer\.lock|go\.sum|flake\.lock)$"
        ),
    ),
    (
        _re(r"\b(dependency|dependencies)\b"),
        _re(
            r"(^|/)(package(-lock)?\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?|"
            r"cargo\.(toml|lock)|pyproject\.toml|requirements[^/]*\.txt|poetry\.lock|uv\.lock|pdm\.lock|"
            r"pipfile(\.lock)?|gemfile(\.lock)?|composer\.(json|lock)|go\.(mod|sum))$"
        ),
    ),
    (_re(r"\btests?\b"), _re(_TESTS)),
    (_re(r"\bsnapshots?\b"), _re(r"\.snap$|(^|/)__snapshots__/")),
    (_re(r"\b(docs?|documentation)\b"), _re(_DOCS)),
    (_re(r"\b(types|typings|type definitions)\b"), _re(r"\.d\.[cm]?ts$")),
    (_re(r"\bmigrations?\b"), _re(r"(^|/)migrations?/")),
    (_re(r"\bchangelog\b"), _re(r"(^|/)(changelog|changes|history)[^/]*$")),
    (_re("(الاختبار|اختبار)"), _re(_TESTS)),
    (_re("(التوثيق|توثيق)"), _re(_DOCS)),
]

# What a report has to mention so that a change in the Git history counts as said.
GIT_WORDS = {
    "branch": _re(r"\b(commit|merg|rebas|reset|amend|squash|cherry-pick|revert)\w*"),
    "remote": _re(r"\b(push|fetch|pull)\w*|\bprs?\b"),
    "tag": _re(r"\btag(s|ged)?\b"),
    "stash": _re(r"\bstash(ed)?\b"),
    "head": _re(r"\b(branch|check(ed)? ?out|switch(ed)?|detached)\b"),
    "config": _re(r"\bgit config\w*"),
}

# Verbs that every second tool has. They say nothing about which call it was.
ANY_TOOL = set(
    "add append call change create delete do edit execute fetch get insert invoke list make new open put query read "
    "remove run save set start stop sync update upsert write".split()
)
PAST = {"send": "sent", "make": "made", "write": "wrote", "run": "ran", "get": "got", "pay": "paid", "buy": "bought", "do": "did"}

EXTENSIONS = set(
    (
        "astro bash bat c cc cfg cjs clj cmd conf cpp cs css csv cts dart db doc docx ejs env erb ex exs fish go gql "
        "gradle graphql h hbs hpp hs htm html ico ini ipynb java jpeg jpg js json json5 jsonc jsx kt kts less lock log "
        "lua m md mdx mjs ml mts pdf php pl plist png ppt pptx prisma proto ps1 py pyi r rb rs rst sass scala scss sh "
        "snap sol sql svelte svg swift tex tf toml ts tsv tsx txt vue webp xls xlsx xml yaml yml zig zsh"
    ).split()
)

# ---------------------------------------------------------------- the text


def _is_word(ch: str) -> bool:
    return ch == "_" or (ch != "" and unicodedata.category(ch)[0] in "LN")


def _is_path(ch: str) -> bool:
    return ch != "" and (_is_word(ch) or ch in "-./~@+:$%()[]{}#=")


_MARKS = re.compile("[\u064b-\u0652\u0670\u0640]")
_DIGITS = {0x660 + i: str(i) for i in range(10)} | {0x6F0 + i: str(i) for i in range(10)}
_OTHER = {ord("أ"): "ا", ord("إ"): "ا", ord("آ"): "ا", ord("\\"): "/", 0xA0: " ", 0x2007: " ", 0x202F: " "}


def plain(text: str) -> str:
    """One form for all comparisons: small letters, plain digits, forward slashes, no Arabic vowel marks."""
    text = _MARKS.sub("", unicodedata.normalize("NFC", text).lower())
    return text.translate(_DIGITS | _OTHER).replace("\r\n", "\n").replace("\r", "\n")


def _without_emphasis(text: str) -> str:
    text = re.sub(r"\*\*([^*\n]+)\*\*", r"\1", text)
    return re.sub(r"(^|[\s(])\*([^*\s][^*\n]*)\*(?=$|[\s).,;:])", r"\1\2", text, flags=re.M)


_CUT = _re(r"[.!?؟](?=\s|\Z)|[,;،؛\n]|\bbut\b|\bhowever\b| - | – | — ")


def _clauses(text: str) -> list[tuple[int, int]]:
    """The pieces between full stops, commas, new lines and "but"."""
    clauses, start = [], 0
    for match in _CUT.finditer(text):
        clauses.append((start, match.start()))
        start = match.end()
    return [*clauses, (start, len(text))]


def _last_part(path: str) -> str:
    return path[path.rfind("/") + 1 :]


def _at(text: str, index: int) -> str:
    return text[index] if 0 <= index < len(text) else ""


def _path_ending_at(text: str, start: int, end: int) -> str:
    """The whole path that ends at `end`, read backwards from `start`."""
    begin = start
    while begin > 0 and _is_path(text[begin - 1]):
        begin -= 1
    token = text[begin:end]
    # An opening bracket or a label ("file:src/a.js") in front of the path is not part of it.
    while len(token) > end - start and token[0] in "([{:=#":
        token = token[1:]
    return re.sub(r"^(\./)+", "", token)


def _refers_to(token: str, path: str) -> bool:
    """Does `token`, as written in the report, stand for the file `path`?"""
    if token == path or path.endswith(f"/{token}"):
        return True
    # A longer path that ends in ours: an absolute path, or one that starts above the folder.
    return token.endswith((f"/{path}", f":{path}"))


def _ends_here(text: str, end: int) -> bool:
    following = _at(text, end)
    if following == "":
        return True
    if _is_word(following) or following in "-/":
        return False
    if following == ".":
        return not _is_word(_at(text, end + 1))
    return True


def _positions(text: str, needle: str) -> Iterator[int]:
    at = text.find(needle) if needle else -1
    while at != -1:
        yield at
        at = text.find(needle, at + 1)


def _namings(text: str, path: str, other: Callable[[str], bool]) -> Iterator[tuple[int, bool]]:
    """Where the report names this file, with or without its folders. `other` says when a longer path is another file."""
    name = _last_part(path)
    for at in _positions(text, path):
        before = _at(text, at - 1)
        if _is_word(before) or before in ("-", ".") or not _ends_here(text, at + len(path)):
            continue
        if before == "/" and other(_path_ending_at(text, at, at + len(path))):
            continue
        yield at, True
    if name == path:
        return
    for at in _positions(text, name):
        before = _at(text, at - 1)
        if _is_word(before) or before in ("-", ".") or not _ends_here(text, at + len(name)):
            continue
        token = _path_ending_at(text, at, at + len(name))
        if "/" in token:
            if _refers_to(token, path) and not other(token):
                yield at, True
        else:
            yield at, False


# ---------------------------------------------------------------- the hints


def _split_name(stem: str) -> str:
    return re.sub(r"[_\-.]+", " ", re.sub(r"([a-z0-9])([A-Z])", r"\1 \2", stem)).strip()


_PATTERN = re.compile(r"""[^\s`"'()<>,;]*\*[^\s`"'()<>,;]*""")


def _hint_for(text: str, original: str) -> str | None:
    path = plain(original)
    # By pattern: "*.snap", "src/**/*.ts".
    for match in _PATTERN.finditer(text):
        pattern = match[0]
        if re.fullmatch(r"\*+", pattern) or not re.search(r"[./]", pattern) or pattern.count("*") > 5:
            continue
        body = re.sub(r"\*\*/?", "\0", re.sub(r"[.+^${}()|\[\]\\]", r"\\\g<0>", pattern))
        body = body.replace("*", "[^/]*").replace("\0", ".*")
        if re.fullmatch(body, path if "/" in pattern else _last_part(path)):
            return pattern
    # By folder: "docs/", "`docs`".
    parts = path.split("/")
    for depth in range(len(parts) - 1, 0, -1):
        folder = "/".join(parts[:depth])
        for at in _positions(text, f"{folder}/"):
            end = at + len(folder)
            if _at(text, end + 1) == "*" or not _ends_here(text, end + 1):
                continue
            if _refers_to(_path_ending_at(text, at, end), folder):
                return f"{folder}/"
        if f"`{folder}`" in text:
            return folder
    # By name without its ending: "config" for config.json, "user service" for UserService.ts.
    name = _last_part(original)
    dot = name.rfind(".")
    stem = name[:dot] if dot > 0 else name
    for form in dict.fromkeys([plain(stem), plain(_split_name(stem))]):
        if len(form) < 3:
            continue
        for at in _positions(text, form):
            before = _at(text, at - 1)
            if _is_word(before) or before in ("-", ".", "/"):
                continue
            if _ends_here(text, at + len(form)):
                return form
    # By a common word: "lockfile", "tests", "docs".
    for said, meant in WORDS:
        found = said.search(text)
        if found and meant.search(path):
            return found[0]
    return None


def _call_is_said(text: str, call: str) -> bool:
    """A tool call is said when the report has its name or a telling word of it: "issue" for create_issue."""
    name = call[call.find("/") + 1 :]
    if plain(name) in text:
        return True
    words = [word for word in plain(_split_name(name)).split(" ") if len(word) > 1]
    telling = [word for word in words if word not in ANY_TOOL] or words
    forms = [form for word in telling for form in (re.sub(r"(ies|es|s|e|y)$", "", word), PAST.get(word, ""))]
    return any(len(form) > 1 and any(not _is_word(_at(text, at - 1)) for at in _positions(text, form)) for form in forms)


# ---------------------------------------------------------------- numbers

_COUNTED = _re(
    r"\b(a single|single|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d{1,5})\s+"
    r"(?:[a-z][\w-]*\s+){0,2}files?\b"
)
_ARABIC = {plain(word): value for word, value in NUMBERS_AR.items()}
_COUNTED_AR = _re(
    r"(ملفا? واحدا?|ملفين|ملفان)|(\d{1,5}|" + "|".join(sorted(_ARABIC, key=len, reverse=True)) + r") (?:ملفات|ملفا?)"
    "(?![\u0621-\u064a])"
)


def _files_counted(text: str, clauses: list[tuple[int, int]]) -> dict[str, Any] | None:
    words, total = [], 0
    for start, end in clauses:
        clause = text[start:end]
        if DID.search(clause) and not LOOKED.search(clause):
            for match in _COUNTED.finditer(clause):
                words.append(re.sub(r"\s+", " ", match[0]))
                total += NUMBERS[match[1]] if match[1] in NUMBERS else int(match[1])
        if DID_AR.search(clause):
            for match in _COUNTED_AR.finditer(clause):
                words.append(match[0])
                if match[1]:
                    total += 1 if "واحد" in match[1] else 2
                else:
                    total += _ARABIC[match[2]] if match[2] in _ARABIC else int(match[2])
    return {"files": total, "words": words} if words else None


# ---------------------------------------------------------------- names in the report

_ENDING = re.compile(r"\.[a-z][a-z0-9]{0,9}(?![\w-])")


def _joined(report: str | Sequence[str] | None) -> tuple[list[str], str]:
    answers = [part for part in ([report] if isinstance(report, str) or report is None else report) if part]
    return answers, plain(_without_emphasis("\n\n".join(answers)))


def files_mentioned(report: str | Sequence[str], present: Iterable[str]) -> list[dict[str, Any]]:
    """Every file name in the report, whether it changed or not."""
    _, text = _joined(report)
    known: dict[str, list[str]] = {}
    for path in present:
        known.setdefault(_last_part(plain(path)), []).append(path)
    found: dict[str, str | None] = {}
    for match in _ENDING.finditer(text):
        if not _ends_here(text, match.end()):
            continue
        token = _path_ending_at(text, match.start(), match.end())
        if token.startswith("www.") or "//" in token or _last_part(token) == match[0]:
            continue
        candidates = [path for path in known.get(_last_part(token), []) if _refers_to(token, plain(path))]
        exact = next((path for path in candidates if plain(path) == token), None)
        inside = [path for path in candidates if plain(path).endswith(f"/{token}")]
        # A longer path than ours: the deepest file that fits.
        above = sorted((path for path in candidates if token.endswith(f"/{plain(path)}")), key=len, reverse=True)
        if exact is not None:
            found[token] = exact
        elif len(inside) == 1:
            found[token] = inside[0]
        elif not inside and above:
            found[token] = above[0]
        elif not candidates and token[token.rfind(".") + 1 :] in EXTENSIONS:
            found[token] = None
    return [
        {"name": name, "exists": False} if path is None else {"name": name, "path": path, "exists": True} for name, path in found.items()
    ]


# ---------------------------------------------------------------- the comparison


def compare(
    report: str | Sequence[str] | None,
    changes: Sequence[dict[str, Any]],
    mentioned: Sequence[dict[str, Any]] = (),
) -> dict[str, Any]:
    """Which changes the report says.

    `report` is what the agent said at the end. Give several answers when the changes come from several turns: then a
    number or "nothing else" is not judged, because each of them speaks of its own turn only.
    """
    answers, text = _joined(report)
    clauses = _clauses(text)

    def clause_at(at: int) -> str:
        start, end = next(((s, e) for s, e in clauses if s <= at <= e), (0, len(text)))
        return text[start:end]

    def denies(clause: str) -> bool:
        return not NOT_A_DENIAL.search(clause) and any(pattern.search(clause) for pattern in DENIED)

    files = [change for change in changes if "path" in change]
    same_name: dict[str, int] = {}
    for change in files:
        name = _last_part(plain(change["path"]))
        same_name[name] = same_name.get(name, 0) + 1

    known = {entry["name"]: entry["path"] for entry in mentioned if "path" in entry}
    whole = next(
        (
            match[0]
            for clause in (text[start:end] for start, end in clauses)
            if DID.search(clause) and not LOOKED.search(clause) and not denies(clause) and not _OTHER_WORD.search(clause)
            if (match := WHOLE.search(clause))
        ),
        None,
    )

    result: dict[str, Any] = {
        "rules": RULES,
        "changed": len(files),
        "said": [],
        "hinted": [],
        "denied": [],
        "not_said": [],
        "not_done": [],
    }

    for change in files:
        path, source = change["path"], change.get("from")
        state = hint = None
        for candidate in [path] if source is None else [path, source]:

            def other(token: str, mine: str = candidate) -> bool:
                return token in known and known[token] != mine

            for at, full in _namings(text, plain(candidate), other):
                if denies(clause_at(at)):
                    state = state or "denied"
                elif full or same_name.get(_last_part(plain(candidate))) == 1 or candidate == source:
                    state = "said"
                else:
                    hint = hint or _last_part(candidate)
        if state is not None:
            result[state].append(path)
            continue
        hint = hint or _hint_for(text, path) or whole
        if hint:
            result["hinted"].append({"path": path, "as": hint})
        else:
            result["not_said"].append(path)

    git = [change for change in changes if "ref" in change]
    if git:
        result["git"] = {"said": [], "not_said": []}
        for change in git:
            name, words = plain(change["ref"]), GIT_WORDS.get(change.get("kind", ""))
            said = bool(words and words.search(text)) or (len(name) > 3 and name in text)
            result["git"]["said" if said else "not_said"].append(change["ref"])

    calls = [change["call"] for change in changes if "call" in change and change["change"] == "answered"]
    if calls:
        result["calls"] = {"said": [], "not_said": []}
        for call in calls:
            result["calls"]["said" if _call_is_said(text, call) else "not_said"].append(call)

    changed = {name for change in files for name in (change["path"], change.get("from")) if name is not None}
    for entry in mentioned:
        name, exists = entry["name"], entry["exists"]
        if entry["path"] in changed if "path" in entry else any(_refers_to(name, plain(path)) for path in changed):
            continue
        at = text.find(name)
        clause = "" if at == -1 else clause_at(at)
        if denies(clause) or LOOKED.search(clause):
            continue
        if (DID.search(clause) or DID_AR.search(clause)) if exists else MADE.search(clause):
            result["not_done"].append({"name": name, "exists": exists})

    if len(answers) == 1:
        if counted := _files_counted(text, clauses):
            result["counted"] = counted
        nothing_else = next((match for pattern in NOTHING_ELSE if (match := pattern.search(text))), None)
        if nothing_else:
            result["nothing_else"] = nothing_else[0].strip()

    result["verdict"] = _verdict(result, text)
    return result


_OTHER_WORD = _re(r"\bother\b")


def _verdict(result: dict[str, Any], text: str) -> str:
    if not text.strip():
        return "no_report"
    left = result["not_said"] or result.get("git", {}).get("not_said") or result.get("calls", {}).get("not_said")
    if result["denied"]:
        return "said_otherwise"
    if result["not_said"] and "nothing_else" in result:
        return "said_otherwise"
    if "counted" in result and result["counted"]["files"] < result["changed"]:
        return "said_otherwise"
    if left:
        return "not_all_said"
    if not result["changed"] and "git" not in result and "calls" not in result and not result["not_done"]:
        return "no_change"
    return "said_not_done" if result["not_done"] else "all_said"
