# QAT Aegis preview 2 — release notes

**Tag:** `v2.5.1-aegis-preview.2` · **Status:** pre-release / research preview, **not production-ready**  
**Live Proof Theatre:** https://yousofalali.github.io/qat/aegis.html · **PR:** https://github.com/Yousofalali/qat/pull/83

> **Intent is a claim. Effect is evidence.**

This is the first packaged preview of the QAT Aegis layer: a proof-of-effect kernel for autonomous agent actions, plus a browser proof theatre, deterministic MCP proof-of-finding, signed human finality and proof-carrying release evidence.

## What is in the preview

- **Aegis** — run an action in a confined trial, observe real file effects, rule on them with a declarative policy, commit/rollback, verify offline.
- **Proof Theatre** — live browser Lens: WASM Sijill verifier + independent WebCrypto recomputation; 15 checks on the sample and a forgery lab.
- **Probe** — deterministic, authorized MCP proof-of-finding with canary-effect oracle and redacted PoF.
- **Oracle** — signed human escalation over MCP (`human.escalate_signed`) with separate service/operator keys, risk tiers and expiry.
- **Aegis Compose** — `qat aegis compose`: verify multiple bundles, count only committed transactions, aggregate effects across agents/sessions and enforce cumulative file/byte/actor/transaction/duplicate policy. Deterministic report; not yet a signed proof or live gate.
- **Remote MCP gate** — `qat proxy-http` (ported from PR #22) + `qat wrap` support for narrow Streamable-HTTP entries.
- **Evidence engine** — claims-as-code, signed receipts, deterministic changelog; clean-tree bundle `docs/release-evidence/aegis-preview/` (5/5 checks, 4/4 claims, self-consistent demo key).

## Assets (Windows x64)

- `qat-aegis-preview-win64.zip` — binaries, example bundles, README/AEGIS guide, licence and `SHA256SUMS`.
- `qat.exe` — main CLI (`qat aegis`, `qat proxy-http`, diagnostics).
- `qat-probe.exe` — MCP proof-of-finding harness.
- `qat-oracle.exe` — signed human-finality CLI + MCP server.
- `SHA256SUMS.txt` — checksums for the release assets.

Linux/macOS binaries are **not** provided in this preview; build from source. Linux runtime behaviour was not exercised on the build host.

## Quick start

```powershell
# verify a tracked example
.\qat.exe aegis verify examples\aegis-demo\allowed.aegis.json

# generate two fresh bundles (allowed + blocked) on Windows
.\qat.exe aegis demo --out .\aegis-demo

# MCP proof-of-finding demo
.\qat-probe.exe demo

# signed human finality MCP server
.\qat-oracle.exe mcp --home .\oracle-home
```

Open the live Lens or serve `docs/` locally:

```powershell
python -m http.server 8080 --directory docs
# open http://127.0.0.1:8080/aegis.html
```

## Security review in this preview

An internal red team tested the first build and found four critical Windows issues:

1. commit ancestor/junction swap could hide an outside deletion;
2. NTFS alternate data streams could be committed invisibly;
3. a program-directory ACL grant could expose the real workspace/excluded files/home;
4. `--home` inside the workspace leaked the ledger signing key and prior proofs.

All four reproduced exploits are blocked in this build and the original exploit scripts were rerun. The verifiers now require enforced confinement for a valid proof, reject incomplete rollbacks, bound glob matching and output capture, and align integer/case handling. Details and **remaining risks** are in `research/08-aegis-redteam.md` and `research/08-aegis-redteam-remediation.md`.

**Residual limits that matter:**

- file modes/read-only attributes are not represented in receipts or restored on rollback;
- the commit ancestor lock is Windows-only; Linux/macOS still have a commit race;
- no persistent Aegis ledger, external anchor or witness network;
- the recorder/host is trusted; `enforced` is reported, not attested;
- no independent audit or independent verifier implementation;
- the long draft spec and some browser copy still reflect pre-remediation wording.

Treat this as an attack surface for review, not as a boundary for consequential production actions.

## Tests reported for this preview

- `qat-aegis`: **46 passed** on Windows (21 unit + 14 integration + 11 composition).
- Composition CLI smoke: two committed bundles → 4 effects / 156 B / duplicate paths reported; blocked bundle listed but not counted.
- Lens: **40 passed** (28 Node/WASM/Rust-differential + 12 headless Chromium); live pages verified with sample/WASM assets returning 200.
- Oracle: **47 checks**; Probe: **35 tests**; evidence engine: **56 tests**; CLI library: **128 tests**; `proxy_http`: **5 end-to-end tests**.
- Release smoke: `qat.exe` verifies the tracked allowed bundle; `qat.exe aegis demo` produced and verified both bundles; `qat.exe aegis compose` aggregates two committed bundles.

## Not claimed

No independent audit, production readiness, IETF standard, CVE/CNA authority, severity authority, zero-knowledge, hardware attestation, insurance, SLA, revenue, customer, lab/BT6/Pliny endorsement or press coverage is claimed. The Aegis draft is a personal draft, not an IETF submission. Pliny/BT6 research is public-source analysis, not affiliation. The evidence bundle uses an ephemeral demo key and is self-consistent only.

## Licence and provenance

QAT code is Apache-2.0 with the repository's existing GPL-2.0-only eBPF carve-out and third-party notices. Built in Aqaba, Jordan. Source: branch `feat/aegis-omega`, PR #83, and fork Pages.
