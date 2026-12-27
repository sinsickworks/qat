#!/usr/bin/env python3
"""Render docs/NEXTGEN_TRIAGE.md to the canonical docs/nextgen.html page.

Reproducible, stdlib-only build:

    python scripts/build-nextgen.py

The Markdown is rendered with the same converter as the white paper, then all
relative Markdown links are rewritten to absolute canonical repository URLs
with ``build-papers.rewrite_links`` (relative to ``docs/``). The template is
adapted from the owner-approved publisher page; this script only writes
``docs/nextgen.html`` — it does not touch the site output directory, any other
repository, or any discovery file.

Canonical URL: https://yousofalali.github.io/qat/nextgen.html
"""
from __future__ import annotations

import html
import importlib.util
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "docs" / "NEXTGEN_TRIAGE.md"
OUT = ROOT / "docs" / "nextgen.html"
RENDERER = ROOT / "scripts" / "render-whitepaper.py"
PAPERS = ROOT / "scripts" / "build-papers.py"
CANONICAL = "https://yousofalali.github.io/qat/nextgen.html"
EXPECTED_TABLES = 7

DESCRIPTION = (
    "Next-generation agent-evidence triage for late 2026 and 2027: what is shipped, "
    "what is proposal, where QAT is genuinely ahead on receipt and verification axes, "
    "where it is behind, and the 30/60/90-day roadmap."
)
OG_DESCRIPTION = (
    "Next-generation agent-evidence triage: shipped vs proposal, QAT's "
    "receipt/verification advantages, its gaps, and the roadmap."
)


def load_module(name: str, path: Path):
    spec = importlib.util.spec_from_file_location(name, path)
    if spec is None or spec.loader is None:
        raise SystemExit(f"cannot load {path}")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


TEMPLATE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>@@TITLE@@ — QAT</title>
<meta name="description" content="@@DESCRIPTION@@" />
<meta name="color-scheme" content="dark" />
<meta name="theme-color" content="#16223f" />
<link rel="canonical" href="@@CANONICAL@@" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="QAT by STEADYWORK" />
<meta property="og:title" content="@@TITLE@@" />
<meta property="og:description" content="@@OG_DESCRIPTION@@" />
<meta property="og:url" content="@@CANONICAL@@" />
<meta property="og:image" content="https://yousofalali.github.io/qat/assets/aegis/social-preview-1280x640.png" />
<meta property="og:image:width" content="1280" />
<meta property="og:image:height" content="640" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="@@TITLE@@" />
<meta name="twitter:description" content="@@OG_DESCRIPTION@@" />
<meta name="twitter:image" content="https://yousofalali.github.io/qat/assets/aegis/social-preview-1280x640.png" />
<link rel="alternate" type="application/atom+xml" title="QAT updates" href="https://yousofalali.github.io/qat/feed.xml" />
<link rel="sitemap" type="application/xml" href="https://yousofalali.github.io/qat/sitemap.xml" />
<link rel="icon" href="assets/brand/favicon-32.png" type="image/png" />
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "TechArticle",
  "headline": "@@TITLE@@",
  "datePublished": "2026-12-27",
  "author": { "@type": "Person", "name": "Yousof Almalkawi", "affiliation": { "@type": "Organization", "name": "STEADYWORK" } },
  "publisher": { "@type": "Organization", "name": "STEADYWORK", "url": "https://steadywrk.app/" },
  "image": "https://yousofalali.github.io/qat/assets/aegis/social-preview-1280x640.png",
  "mainEntityOfPage": "@@CANONICAL@@"
}
</script>
<style>
:root { --bg:#16223f; --panel:#1d2b4a; --line:rgba(233,193,120,.28); --gold:#e9c178; --cyan:#74d9d2; --ink:#f1ebdf; --muted:#c3cad9; --display:Georgia,"Times New Roman",serif; --sans:"Segoe UI",system-ui,-apple-system,sans-serif; --mono:Consolas,"Cascadia Mono",ui-monospace,monospace; }
* { box-sizing:border-box; }
body { margin:0; color:var(--ink); background:var(--bg); font:17px/1.72 var(--display); }
a { color:var(--cyan); text-decoration:none; }
a:hover { text-decoration:underline; }
header.top { border-bottom:1px solid var(--line); background:rgba(12,22,43,.94); position:sticky; top:0; z-index:20; }
.bar { max-width:1160px; margin:0 auto; padding:0 24px; min-height:60px; display:flex; align-items:center; justify-content:space-between; gap:18px; }
.brand { display:inline-flex; align-items:center; gap:9px; color:var(--ink); font:700 18px/1 Georgia,serif; letter-spacing:.05em; }
.brand img { width:28px; height:28px; }
.brand small { color:var(--gold); font:10px/1.3 var(--mono); letter-spacing:.14em; text-transform:uppercase; margin-left:4px; }
nav.top { display:flex; flex-wrap:wrap; gap:16px; font:12px/1.4 var(--mono); }
nav.top a { color:var(--muted); }
.wrap { max-width:940px; margin:0 auto; padding:0 24px; }
main { padding:40px 0 70px; }
main h1 { font:400 clamp(34px,4.6vw,58px)/1.06 var(--display); letter-spacing:-.02em; margin:0 0 18px; }
main h2 { font:400 clamp(27px,3.2vw,38px)/1.14 var(--display); margin:46px 0 14px; letter-spacing:-.01em; }
main h3 { font:400 23px/1.25 var(--display); margin:30px 0 10px; color:#f3e6cd; }
main h4 { font:700 17px/1.3 var(--sans); margin:24px 0 8px; color:var(--gold); }
main p { margin:0 0 15px; color:#dfe4ee; }
main strong { color:#fff; }
main ul, main ol { margin:0 0 18px; padding-left:24px; color:#dfe4ee; }
main li { margin:5px 0; }
main code { font:12.5px/1.5 var(--mono); background:rgba(116,217,210,.09); border:1px solid rgba(116,217,210,.18); border-radius:5px; padding:2px 5px; color:#c6f2ee; word-break:break-word; }
main pre { background:#0d172c; border:1px solid var(--line); border-radius:10px; padding:16px; overflow:auto; }
main pre code { background:none; border:0; padding:0; }
main blockquote { margin:20px 0; padding:6px 0 6px 20px; border-left:2px solid var(--gold); color:#f1e7d0; font-style:italic; }
main blockquote p { margin:0; }
main hr { border:0; border-top:1px solid var(--line); margin:36px 0; }
.table-wrap { overflow-x:auto; margin:20px 0 24px; border:1px solid var(--line); border-radius:10px; }
table { border-collapse:collapse; width:100%; font:13px/1.55 var(--sans); }
th { text-align:left; background:#1b2a48; color:var(--gold); padding:10px 12px; font:10.5px/1.4 var(--mono); letter-spacing:.06em; text-transform:uppercase; border-bottom:1px solid var(--line); vertical-align:top; }
td { padding:10px 12px; border-bottom:1px solid var(--line); color:#d5dbe8; vertical-align:top; }
tr:last-child td { border-bottom:0; }
.note { margin:28px 0 0; padding:14px 16px; border:1px solid var(--line); border-radius:10px; color:var(--muted); font:13px/1.6 var(--sans); }
footer { border-top:1px solid var(--line); padding:26px 0 44px; color:var(--muted); font:13px/1.7 var(--sans); }
footer a { color:var(--gold); }
.foot { max-width:940px; margin:0 auto; padding:0 24px; display:flex; flex-wrap:wrap; justify-content:space-between; gap:16px; }
.cover { padding:42px 0 24px; border-bottom:1px solid var(--line); margin-bottom:26px; }
.cover h1 { font:400 clamp(34px,4.6vw,58px)/1.06 var(--display); letter-spacing:-.02em; margin:0 0 18px; }
.kicker { font:11px/1.5 var(--mono); letter-spacing:.16em; text-transform:uppercase; color:var(--gold); margin:0 0 12px; }
.meta { color:var(--muted); font:12.5px/1.7 var(--mono); }
@media (max-width:680px) { body { font-size:16px; } .wrap,.foot { padding:0 16px; } nav.top { display:none; } }
@media print { header.top,footer { display:none; } body { background:#fff; color:#111; } a { color:#111; text-decoration:underline; } main p, main li, td { color:#111; } main code, main pre, th, td { background:#f4f4f4; color:#111; border-color:#bbb; } }
</style>
</head>
<body>
<header class="top">
  <div class="bar">
    <a class="brand" href="index.html"><img src="assets/brand/qat-mark-512.png" alt="" /><span>QAT <small>Next-gen triage · 2027</small></span></a>
    <nav class="top" aria-label="Primary">
      <a href="index.html">Home</a>
      <a href="papers.html">Papers</a>
      <a href="accreditation.html">Verification register</a>
      <a href="aegis.html">Aegis Lens</a>
      <a href="https://github.com/Yousofalali/qat">GitHub</a>
    </nav>
  </div>
</header>
<div class="wrap">
  <div class="cover">
    <p class="kicker">QAT NEXT-GEN RESEARCH · 2026-12-27 · AQABA, JORDAN</p>
    <h1>@@TITLE@@</h1>
    <p class="meta">Yousof Almalkawi · STEADYWORK · Working paper for public review; not peer reviewed, not an independent audit. QAT software DOI <a href="https://doi.org/10.5281/zenodo.25463794">10.5281/zenodo.25463794</a> is for v2.4.0; this paper has no DOI or arXiv ID.</p>
  </div>
  <main>
@@CONTENT@@
    <p class="note"><strong>Status.</strong> This is a working triage for public review. Claims about QAT are bounded by the <a href="https://yousofalali.github.io/qat/AEGIS_CLAIMS.md">Aegis claim ledger</a> and the <a href="https://yousofalali.github.io/qat/accreditation.html">verification &amp; accreditation register</a>. Third-party statuses are public-source observations as of the access date, not hands-on evaluation. No external audit, peer review, standards adoption, independent reproduction, endorsement or customer is claimed.</p>
  </main>
</div>
<footer>
  <div class="foot">
    <div>QAT · قَطّ — Intent is a claim. Effect is evidence. Built in Aqaba, Jordan · STEADYWORK.</div>
    <div><a href="index.html">Home</a> · <a href="papers.html">Papers</a> · <a href="accreditation.html">Verification register</a> · <a href="https://github.com/Yousofalali/qat/releases/tag/v2.6.0">v2.6.0</a> · <a href="https://github.com/Yousofalali/qat">GitHub</a></div>
  </div>
</footer>
</body>
</html>
"""


def main() -> int:
    if not SRC.is_file():
        print(f"missing {SRC}")
        return 1
    renderer = load_module("qat_render", RENDERER)
    papers = load_module("qat_papers", PAPERS)
    markdown = SRC.read_text(encoding="utf-8")
    title, content, _toc = renderer.convert(markdown)
    content = papers.rewrite_links(content, "docs/")
    content = papers.rewrite_images(content, "docs/")

    tables = content.count("<table>")
    if tables != EXPECTED_TABLES:
        raise SystemExit(f"expected {EXPECTED_TABLES} tables in rendered memo, found {tables}")
    if "docs/docs/" in content:
        raise SystemExit("refusing to write page: a docs/docs/ link survived")
    relative = [
        target
        for target in re.findall(r'(?:href|src)="([^"]+)"', content)
        if not re.match(r"^(?:https?:|mailto:|data:|#)", target)
    ]
    if relative:
        raise SystemExit(f"refusing to write page: {len(relative)} relative link(s) survived: {relative[:3]}")

    title_html = html.escape(title.strip())
    page = (
        TEMPLATE.replace("@@TITLE@@", title_html)
        .replace("@@DESCRIPTION@@", html.escape(DESCRIPTION, quote=True))
        .replace("@@OG_DESCRIPTION@@", html.escape(OG_DESCRIPTION, quote=True))
        .replace("@@CANONICAL@@", CANONICAL)
        .replace("@@CONTENT@@", content)
    )
    OUT.write_text(page, encoding="utf-8")
    print(
        f"wrote {OUT.relative_to(ROOT).as_posix()} ({OUT.stat().st_size} bytes); "
        f"h1={title!r}; tables={tables}; canonical={CANONICAL}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
