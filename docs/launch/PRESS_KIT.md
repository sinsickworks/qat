# QAT Aegis — press kit

**Status:** draft for review · 2026-12-27 · nothing in this kit has been distributed  
**Canonical repo:** <https://github.com/Yousofalali/qat> · **PR #83 merged at `d78ad1c`:** <https://github.com/Yousofalali/qat/pull/83>  
**Live Proof Theatre (canonical Pages):** <https://yousofalali.github.io/qat/aegis.html> · **verify-receipt:** <https://yousofalali.github.io/qat/verify-receipt.html>  
**Release:** <https://github.com/Yousofalali/qat/releases/tag/v2.6.0> — `qat-v2.6.0-windows-x64.zip` and `SHA256SUMS.txt` on the canonical repo  
**Media/contact:** hello@steadywrk.app · <https://steadywrk.app/yousof>

> Read [`docs/AEGIS_CLAIMS.md`](../AEGIS_CLAIMS.md) before publishing anything. If a sentence is not supported there, do not print it.

## Boilerplate (about 90 words)

**QAT** is an open-source proof-of-effect layer for autonomous agents, built by **STEADYWORK** in Aqaba, Jordan. QAT Aegis runs an agent action in a bounded trial, observes the real file effects, rules on them with a deterministic policy, optionally commits or rolls back, and seals a signed receipt that a third party can verify offline. Its browser **Proof Theatre** replays the evidence and recomputes the commitments with WebCrypto and WASM. The project also includes deterministic MCP proof-of-finding (Probe), signed human escalation (Oracle), a proof-carrying release-evidence engine and a pack-hunt composition report.

**Tagline:** **Intent is a claim. Effect is evidence.**

## Founder

**Yousof Almalkawi** — Co-founder & Chief Agentic Systems Architect, STEADYWORK · Aqaba, Jordan.  
Public profile: <https://steadywrk.app/yousof> · GitHub: <https://github.com/Yousofalali>

Yousof works across low-level systems, Rust/C++/Python, deterministic policy, evidence formats and open-source software. Public projects attributed to him/STEADYWORK include **QAT**, **Guarana** (Nintendo Switch 2 emulator for integrated GPUs and handhelds) and **Proteus** (experimental Windows terminal in Rust with session journaling and undoable commands). Keep the bio to what is on the public profile; do not add credentials, funding, headcount or employer history not supplied by him.

**Suggested short bio:** “Yousof Almalkawi is co-founder and Chief Agentic Systems Architect at STEADYWORK in Aqaba, Jordan. He builds the evidence and control layer for autonomous agents: bounded execution, signed records, offline verification and human finality. QAT is his open proof-of-effect project.”

**A quote safely attributable to the project (not a fresh interview):** “Intent is a claim. Effect is evidence.” — QAT project tagline.

## The story in one screen

- **The gap:** gateways decide before an action; logs describe it afterwards; neither lets a stranger verify what actually changed.
- **The object:** an **effect transaction** — bound trial → observed effect diff → policy verdict → commit or rollback → signed proof → optional human decision.
- **The proof moment:** open the live Proof Theatre; replay the effects; try to forge a preview or the ledger; watch which witness catches it. No install, nothing uploaded.
- **The credibility test we ran on ourselves:** an internal adversarial review found four critical Windows issues in the first build (commit ancestor/junction swap, hidden NTFS alternate streams, over-broad program-directory access, `--home` inside the workspace leaking the signing key). The original exploit scripts now fail; residual risks are published.
- **The next evidence surface:** the June 2026 Fable 5 dispute showed a second gap — AI safety claims argued through screenshots and press statements, with no shared reproducible protocol. QAT’s design brief for **Trust Receipts for AI red-team claims** is public; it is a design, not shipped.
- **Who we want to hear from:** gateways/harnesses, red teams, lab safety/control teams, auditors/insurers (later), and independent verifier implementers.

## Verified facts for fact-checkers

| Fact | Evidence |
|---|---|
| Aegis test suite: **48 passed** on Windows (22 unit + 15 integration + 11 composition) | `cargo test -p qat-aegis --locked`; claim ledger |
| Optional preview authorization binding: hash-only `qat-aegis.authorization-binding/1` (`kind` `wag-token`/`agent-passport`, SHA-256 `digest`, optional unverified `action_id`/`issuer`); covered by receipt id, transaction node and Sijill proof; 14 checks unbound / 15 bound; strict verify flags. **C1 is partial:** token/passport validation, DPoP, nonce/expiry, issuer pinning and the full `qat-authorization-binding/1` / receipt-v2 profile are not implemented | `docs/AUTH_BINDING.md`; `crates/qat-aegis/src/receipt.rs`, `verify.rs` |
| Browser Lens: **40 checks pass** (28 Node/WASM/Rust-differential + 12 headless Chromium) | `tests/aegis_browser.mjs`; run log |
| Live Proof Theatre: sample loads; Sijill WASM verifies; **15 independent checks pass**; forgeries rejected | <https://yousofalali.github.io/qat/aegis.html>; screenshot |
| Canonical Pages live: Lens, `verify-receipt`, whitepaper and attack range return 200; `verify-receipt` is hosted there (`verify.steadywrk.app` still does not resolve) | <https://yousofalali.github.io/qat/>; verified 2026-12-27 |
| Oracle: **47 checks**; Probe: **36 tests**; evidence engine: **56 tests**; CLI lib: **137 tests**; proxy-http: **5 end-to-end tests** | repo commands; reports |
| Signed preview evidence bundle (rebuilt at `18a1faa`, 48 Aegis tests): **6/6 checks, 5/5 claims, gate PASS** at that commit, including strict authorization-binding verification; manifest SHA-256 `19ccf94a5d92…`; ephemeral demo key, self-consistent | `docs/release-evidence/aegis-preview/`; `docs/RELEASE_EVIDENCE.md` |
| Four critical Windows red-team findings fixed; original exploits rerun and blocked | `research/08-aegis-redteam.md`; `research/08-aegis-redteam-remediation.md` |
| Preview Windows binaries published on the fork with SHA-256 checksums; zip checksum verified after download | fork pre-release page |
| Research includes primary-source-graded Pliny/BT6/Fable 5 analysis | `research/11-pliny-liberation.md` |

## Visual assets

- **Live Proof Theatre:** <https://yousofalali.github.io/qat/aegis.html>
- **White paper:** `docs/whitepaper.html` · <https://yousofalali.github.io/qat/whitepaper.html> (the hundredfold thesis, architecture, security review, falsifiers and roadmap)
- **Hero / stage / tampered / forgery-lab / mobile screenshots:** `docs/assets/aegis/proof-theatre-*.png`
- **Animated tour (real screenshots):** `docs/assets/aegis/aegis-tour.gif`
- **GitHub/social preview 1280×640:** `docs/assets/aegis/social-preview-1280x640.png` (upload via repo Settings → Social preview; GitHub has no REST endpoint for it; **not uploaded yet**)
- **Brand mark / banner / favicon:** `assets/brand/`, `docs/logo.svg`, `docs/banner.png`, `docs/assets/brand/`
- **Architecture:** `docs/AEGIS_ARCHITECTURE.md`; **draft spec:** `docs/specs/draft-almalkawi-qat-aegis-effect-receipts-00.md` (personal draft, not IETF)
- **Security report + remediation:** `research/08-aegis-redteam.md`, `research/08-aegis-redteam-remediation.md`

## Story angles

1. **“The agent said it did the job. Here is the proof — or there isn’t one.”** The effect-transaction object and the browser recomputation.
2. **“We red-teamed our own agent proof layer and published what broke.”** Four critical Windows issues, the fixes, and the residual Unix race/metadata gaps.
3. **“Screenshots are not a safety protocol.”** The Fable 5 dispute and the case for reproducible AI red-team claim receipts. Frame as analysis, not accusation.
4. **“From Aqaba, an open evidence layer for the agent economy.”** STEADYWORK, the Jordan/Aqaba context, open-source craft.
5. **“Human finality is more than a button.”** QAT Oracle, role-bound signatures, expiry, and what remains (quorum, authority, SLA, remedy).

## What not to print

- Not audited; not a production boundary; no independent reproduction; no SLSA/insurance/certification.
- No “unbreakable”, “best”, “#1”, “world-class”, “secure by design”, “production-ready”.
- No “IETF standard”, “SCITT-conformant”, “CVE”, “CNA”, “severity rating”.
- No claim of mandatory or validated token/passport binding, DPoP, nonce/expiry enforcement, issuer pinning or the full `qat-authorization-binding/1` / receipt-v2 profile. The optional preview binding is hash-only; C1 is **partial**.
- No revenue, customer, valuation, funding, headcount, partnership, lab endorsement or investor claim.
- No claim that Pliny, BT6, Anthropic, CSA, IETF or any lab endorses or works with QAT.
- No claim that emails were read or press releases sent.
- The Fable 5 screenshots/leaks are contested; attribute claims to their sources and say Anthropic disputed them.

## Media workflow (owner-approved)

1. Owner reviews `docs/AEGIS_CLAIMS.md`, `PRESS_RELEASE.md` and this kit.
2. Choose the target category: AI/agent security, developer tools, open-source systems, Jordan/MENA tech.
3. Prepare one tailored pitch with the live Lens, one screenshot/GIF, the PR, and a concrete news hook.
4. Send only from an owner-controlled email address. Do not scrape addresses or mass-mail. No embargo or exclusive is promised unless the owner confirms it.
5. Log every outgoing message and answer fact-check questions from the claim ledger.

Nothing has been sent; this kit is preparation.
