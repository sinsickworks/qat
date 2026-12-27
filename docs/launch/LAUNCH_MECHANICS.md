# QAT Aegis — launch mechanics: the six-layer attack plan

**Status:** owner-facing execution plan · 2026-12-27 · **not published.** Nothing in this file has been posted, emailed, submitted, opened as a PR, or sent to anyone. This is a plan plus exact drafts; the owner must authorise and personally perform every external action.
**Canonical repo:** <https://github.com/Yousofalali/qat> · **PR:** <https://github.com/Yousofalali/qat/pull/83> · **Live Lens:** <https://yousofalali.github.io/qat/aegis.html> · **Release:** <https://github.com/Yousofalali/qat/releases/tag/v2.6.0>
**Claims source of truth:** [AEGIS_CLAIMS.md](../AEGIS_CLAIMS.md). If this plan and the claim ledger disagree, the ledger wins. Numbers in this file are either (a) verified in the tree on 2026-12-27, (b) explicitly labelled "in progress / verify at preflight", or (c) labelled hypothesis.
**Companion drafts:** [SHOW_HN.md](SHOW_HN.md) · [X_THREAD.md](X_THREAD.md) · [ENTERPRISE_WEDGE.md](ENTERPRISE_WEDGE.md) · [ECOSYSTEM.md](../ECOSYSTEM.md) · [GTM.md](GTM.md) · [VISIBILITY_AUDIT.md](../VISIBILITY_AUDIT.md).

**The one-line strategy:** stop asking people to believe a claim; give them a receipt and a way to break it. The launch is not "QAT is the category leader." The launch is **"here is a new object, here are 25 attacks we ran against it, here is the raw data, here is what is still broken, now try to break it or build a verifier."**

**Launch hooks (revised 2026-12-27; use, but keep them scoped — §0.2b):** **"Tokens expire; receipts remain verifiable."** Logs, traces and transcripts persist after token expiry, but they are generally vendor-/backend-hosted records, not portable signed receipts. **"Identity at the gate is not an execution record."** Runtime controls and hosted logs/audit exist; what is missing from public documentation is an offline, portable, third-party-recomputable receipt of observed effects. · **"WAG + Agent Passport are the authorization half. Show us the post-execution proof."** ([challenge](WAG_PASSPORT_CHALLENGE.md); WAG = IETF Workload Authorization Grant; Agent Passport = individual IETF draft; vendors also ship runtime controls and hosted audit; QAT has only an **optional preview** hash-only digest commitment in Aegis receipt v1, not token/passport validation or a full binding — C1 partial; see [AUTH_BINDING.md](../AUTH_BINDING.md).)

**Hard rule for every layer:** no bots, no vote rings, no bought stars, no astroturf, no fake accounts, no fabricated benchmarks/customers/audits/revenue/endorsements, no impersonation, no competitor mockery, and no "the repo is a joke" framing. Lekan Dennis's first-impression feedback and Jon Geater's standards routing were useful input and are treated as such in [EMAIL_FEEDBACK.md](../EMAIL_FEEDBACK.md); neither person is a target of any campaign.

---

## 0. Read this first: what is real, what is narrative, what blocks the launch

### 0.1 The honest starting line

| Fact | State on 2026-12-27 | Evidence |
|---|---|---|
| Code on public main | PR #83 merged into canonical `main` at `d78ad1c`; profile PR #3 merged; follow-up authorization-binding preview on `feat/aegis-auth-binding` | [PR #83](https://github.com/Yousofalali/qat/pull/83); [canonical repo](https://github.com/Yousofalali/qat) |
| Live preview | Lens, overview, whitepaper, papers and verification register return HTTP 200 on canonical Pages | Verified after the Pages build; [Lens](https://yousofalali.github.io/qat/aegis.html), [overview](https://yousofalali.github.io/qat/aegis-overview.html), [whitepaper](https://yousofalali.github.io/qat/whitepaper.html) |
| Release artefact | `v2.6.0` on the canonical repo: `qat-v2.6.0-windows-x64.zip`, Windows installer, Linux/macOS tarballs and `SHA256SUMS.txt` | [release](https://github.com/Yousofalali/qat/releases/tag/v2.6.0) |
| Tests / local evidence | Aegis **48** (22 unit + 15 integration + 11 composition); Lens **40**; verify-receipt **22 passing** (10 core/Node + 12 headless browser; verified 2026-12-27); Oracle 47; Probe **36** (29 unit + 7 integration; re-run 2026-12-27); evidence 56; proxy-http 5 end-to-end; CLI lib **137** (incl. 9 HUD tests; re-run 2026-12-27); Python thin client 7; Python guard 12 + 4 adapter/dispatcher; Node client 8; AEGIS-Bench v0 11/11 local scenarios | [AEGIS_CLAIMS.md](../AEGIS_CLAIMS.md); [VERIFY_RECEIPT.md](../VERIFY_RECEIPT.md); [AEGIS-BENCH local results](../../bench/aegis-bench-v0/results/AEGIS-BENCH-local-2026-12-27.md) |
| Browser verification | Aegis Lens live on canonical Pages (40 tests; Aegis demo bundles). `docs/verify-receipt.html` + `docs/verify-receipt.js` live on canonical Pages, 22 tests passing including 12 headless-browser checks; verifies signed `.qat-proof` and `qat.redacted-proof/1` (with original + pinned key; zero network after load). | `verify.steadywrk.app` does not resolve (no live custom domain); the page lives on canonical Pages. It is not an Aegis effect-receipt, DPoP or chain verifier, and not an independent audit. [VERIFY_RECEIPT.md](../VERIFY_RECEIPT.md) is current status. | [VERIFY_RECEIPT.md](../VERIFY_RECEIPT.md) &middot; [verify-receipt.html](../verify-receipt.html) |
| Internal adversarial review | Four critical Windows issues found and fixed; original exploits now fail; residual limits published | [red-team report](../../research/08-aegis-redteam.md); [remediation](../../research/08-aegis-redteam-remediation.md) |
| Upstream merge and Pages | **Done via the owner's browser session** (PR #83 at `d78ad1c`; canonical Pages built). The automation token did not have upstream write. | [GITHUB_UNLOCK.md](GITHUB_UNLOCK.md) |
| External audit, independent reproduction, competitor benchmark, customers, revenue, press, design partners | **None.** | [AEGIS_CLAIMS.md](../AEGIS_CLAIMS.md) §"What is not claimed" |
| Social accounts (HN, X, LinkedIn, Reddit, Mastodon, Bluesky, Product Hunt) | **Not authorized / not accessed / nothing posted.** | [VISIBILITY_AUDIT.md](../VISIBILITY_AUDIT.md) §5 |
| Email / press / partner outreach | **Nothing sent.** Threads in one mailbox were read for feedback only; no replies sent. | [EMAIL_FEEDBACK.md](../EMAIL_FEEDBACK.md) |
| 25-case attack range + split-screen video | **In tree; verified run record.** `labs/aegis-attack-range/results/attack-range-25.*` reports 25/25 rejected, valid control accepted, all 14 verifier checks exercised, exit 0 (run at commit `a301b939`, 2026-12-27). Page `docs/aegis-attack-range.html`, video `docs/assets/aegis/attack-range/aegis-attack-range-25.mp4`, poster, GIF and [lab README/case matrix](../../labs/aegis-attack-range/README.md) exist. **Self-run; not an audit.** | `labs/aegis-attack-range/results/`; verify assets/hashes at preflight |
| HUD, Python guard, Node client, adapter samples, integration PR kit | **In tree (preview):** `qat aegis-hud` (9 HUD tests), Python guard (12 guard + 4 adapter/dispatcher tests), Node client (8 tests), adapter samples (handler cores tested; framework wiring **not executed** against the external frameworks). Integration PR kit ([INTEGRATION_PRS.md](INTEGRATION_PRS.md)) exists. Nothing published to registries. | [INTEGRATIONS.md](../INTEGRATIONS.md); [AEGIS_HUD.md](../AEGIS_HUD.md); verify tree |
| Standards status | Personal drafts; no IETF submission; not SCITT work; not an IETF standard. SECDISPATCH has concluded and merged into DISPATCH. | [email feedback](../EMAIL_FEEDBACK.md); [specs README](../specs/README.md); [DISPATCH](https://datatracker.ietf.org/wg/dispatch/about/) |

### 0.2 The six layers at a glance

| Layer | What exists today | The next move (this plan) | Gate before public claim |
|---|---|---|---|
| **L1** Benchmarks & adversarial proof | Self-measurement harness; 25-case range + video in tree; internal red team | Audit the 25-case run, publish the case list/README, get independent reproduction; pre-register a comparative evaluation; invite external entrants and independent verifier | No "dominance", "best" or "beats X" language without L3/L4 external evidence |
| **L2** Zero-config drop-in interception | Live Lens (0 install); CLI demo/run/verify/compose; MCP proxy/wrap; Action, Python guard, Node client, Python client, plugin, HUD in tree; adapter samples in tree (framework wiring untested) | Prove a <5-minute funnel; test adapters against real frameworks; state plainly that this is process/tool-level, not kernel/network interception | Never imply interception of tool calls or effects that do not pass through a QAT-mediated path |
| **L3** Supply-chain & ecosystem gravity | Action/SDKs/plugin in tree, not published; preview release on fork; SBOM partial; no signing/provenance | Merge upstream, then harden release supply chain and publish through registries with provenance; earn one real dependency | No "SLSA/Sigstore verified", "audited", "supply-chain secure", or "enterprise-ready" claim until implemented |
| **L4** Multi-repo constellation & citation engineering | Docs, spec, claims, DOI for v2.4.0, llms.txt, sitemap, JSON-LD in places | Canonical URL + DOI + citation map; `Dataset`/`SoftwareSourceCode` JSON-LD; DISPATCH problem statement; fix stale llms.txt/DOI and canonical tags | No fake authors, citation rings, doorway pages, mass list PRs, or self-generated Wikipedia pages |
| **L5** Coordinated launch | Drafts only; account access absent; upstream merge pending | T-7 → T+7 runbook with preflight gate; HN + X synchronised; owner-authored copy; 2–3h owner presence; correction playbook | Owner authorisation + every preflight box green; no vote requests, no automated posting, no generated HN text |
| **L6** Sovereign & enterprise wedge | Draft pilot briefs; no offers sent; no customers; no procurement artefacts | Evidence-room pilot tiers, ICP list, outreach sequences, procurement checklist, no-overclaim language | No "certified/compliant/sovereign/cleared/endorsed/insured"; counsel review before contracts |

### 0.2b Authorization vs post-execution evidence — the evidence-backed contrast

**Use these hooks, scoped exactly as written (revised 2026-12-27 after [BATTLEFIELD.md](../BATTLEFIELD.md)/[research/14](../../research/14-bigcorp-battlefield.md)):**

- **"Tokens expire; receipts remain verifiable."** Logs, traces and transcripts persist after token expiry, but they are generally vendor-/backend-hosted records, not portable signed receipts. After the token, gateway and vendor are gone, can a third party recompute what changed?
- **"Identity at the gate is not an execution record."** Runtime controls, identities, gateways and hosted logs/audit exist and are useful; what is rare in public documentation is an offline, portable, third-party-recomputable receipt of observed effects.
- **Do not use the older universal framings:** "Zero post-execution proof", "blindness inside the runtime", "optional signatures + heavy enterprise SIEM plumbing". They are overbroad or mechanically inaccurate: logs/transcripts remain; runtime controls exist; audit records are generally unsigned telemetry by design. Use the evidence-backed wording above.

| | Authorization / identity and runtime records | Post-execution effect evidence (QAT Aegis aim) |
|---|---|---|
| **Examples** | WAG (IETF Workload Authorization Grant, `draft-carleton-workload-authz-grant-02`, WIMSE-adopted 2026-12-22; co-authors include engineers from Anthropic, OpenAI, Okta, Defakto and Ping Identity); Agent Passport (`draft-le-agent-passport-03`, individual draft); DPoP/sender-constrained tokens; gateways; runtime controls (e.g., hooks, AgentCore Policy, MXC, Agent Gateway); hosted audit/logs (Purview, CloudTrail, Cloud Audit Logs, System Log, Compliance API, OTel) | Aegis receipt + before/after tree roots + effect diff + policy verdict + commit state + signed ledger proof, verified offline; signed proxy ledger nodes for QAT-routed calls; in-tree browser verifiers (Lens for Aegis bundles; `verify-receipt` for `.qat-proof` and redacted projections) |
| **Proves** | Which identity/build was allowed to call at decision time; runtime policies/denials and hosted records of activity; that a WAG grant/Agent Passport assertion existed (within their stated semantics) | What the mediated action actually changed, under which policy, with what commit outcome (F2); allow/deny decisions for QAT-mediated calls as signed `observed` ledger nodes |
| **Does not, by itself, prove** | An offline, portable, third-party-recomputable effect receipt; a binding from the authorization artifact to the observed outcome. Hosted logs are not portable signed receipts. | That the recorder/host was honest (trusted); coverage of unproxied tools/syscalls/network; that the policy was wise; identity without a key pin; full WAG/Agent Passport binding (not implemented; only optional preview hash digest) |
| **After expiry** | Token no longer usable; logs/transcripts may remain in the vendor/customer backend, usually unsigned and account-gated | Receipt remains verifiable offline under its trust model (self-consistent unless the ledger key is pinned); binding proves which authorization context was in force, not that the token was valid at verification time |
| **QAT current vs proposed** | QAT is not an identity/authorization provider; **no DPoP, token/passport validation, full WAG or Agent Passport binding, or cross-call chain is shipped** | **Shipped/in tree:** Aegis preview (file contents only), optional preview hash-only authorization digest in Aegis receipt v1 (kind + SHA-256 + optional unverified metadata; strict verify flags; 48 Aegis tests), signed proxy decisions for routed calls, BLAKE3+SHA-256 commitments, offline native + WASM verification, `redacted-proof/1` (unsigned, not encryption), Lens (40 tests, live on canonical Pages), `verify-receipt` (22 tests passing, including 12 headless-browser checks; in tree, **live on canonical Pages/not a live custom domain**). **Not shipped:** validated WAG-token/Agent-Passport binding, mandatory binding, nonce/expiry/DPoP context, per-call Merkle chain, TEE, PQC, external anchors/witness, independent verifier/audit |

**Scoped counter-position:** For calls routed through `qat proxy`/`wrap`, each `tools/call` decision — allow **and** deny — is recorded as a signed `observed` ledger node (raw arguments stored only as BLAKE3+SHA-256 digests) in a hash-chained, parent-linked Merkle-DAG; `qat proof verify` checks it offline; the `qat-verify-wasm` module verifies the ledger in WASM; `qat proof redact` produces `qat.redacted-proof/1` (salted per-field BLAKE3 commitments, optional openings; **unsigned, not encryption, not zero-knowledge**); `docs/verify-receipt.html` (in tree, tested, live on canonical Pages) can verify a signed `.qat-proof` and a `qat.redacted-proof/1` with original + pinned key. It covers **only QAT-mediated calls**: unproxied tools, the agent's own shell and syscalls are not observed; Aegis does not observe network/process/message/payment effects. Do not say "every tool call", "all syscalls", "hardware-attested", "TEE", "PQC", "DPoP", "WAG binding" (full) or "cross-call chain" as shipped features; the optional preview hash-only Aegis binding must be described with its limits.

**Related receipt work exists; QAT is not first or only.** [SCITT RFC 9943/9942](https://www.rfc-editor.org/rfc/rfc9943.html) define transparency-service receipts; [`draft-noa-scitt-ai-agent-receipt-01`](https://datatracker.ietf.org/doc/draft-noa-scitt-ai-agent-receipt/) defines a signed per-action record of what the governed boundary recorded (offline-verifiable, with a reference implementation and further language verifiers; it explicitly does not claim a physical effect); [`draft-nelson-agent-delegation-receipts-15`](https://datatracker.ietf.org/doc/draft-nelson-agent-delegation-receipts/) covers pre-execution authority; Agent Passport covers identity/build/delegation. QAT's distinction is the **recomputed observed effect** under a bounded trial/commit transaction for mediated **file** effects, not the word "receipt". **"Receipt" is not a differentiator.**

**A category contrast to test, not a claim about any named vendor:** vendor-hosted telemetry and audit trails (OTel, SIEM, Purview, CloudTrail, Cloud Audit Logs, hosted console records) are not portable signed receipts; audit records are generally **unsigned by design**. QAT's evidence path is signed on its mediated route, but verification is **self-consistent unless the ledger key is pinned out of band**; some projections (`redacted-proof/1`) are **unsigned**; there are no SIEM connectors. Invite a fair comparison; do not assert how other products work.

### 0.2c The "WAG + Agent Passport = Half a System" challenge

**WAG** = the IETF **Workload Authorization Grant** (`draft-carleton-workload-authz-grant-02`, WIMSE-adopted 2026-12-22; co-authors include engineers from Anthropic, OpenAI, Okta, Defakto and Ping Identity per BATTLEFIELD); an OAuth grant for **call-time authorization**, not a gateway and not post-execution evidence. **Agent Passport** = individual IETF draft `draft-le-agent-passport-03` (holder key/controller/build binding; delegation receipts; not an Okta product; its own non-goal is that it does not prove the named build is running). Together they are the **authorization/identity half**; vendors also ship runtime controls, gateways and hosted audit/logs, so "half a system" does not mean nothing else exists. The challenge asks any WAG / Agent Passport / identity / gateway / runtime-control / hosted-audit team to submit an offline-verifiable post-execution receipt that **binds the WAG token hash or Agent Passport digest to observed effects**. **QAT has only an optional preview hash-only digest commitment in Aegis v0 (C1 partial)** — it is not mandatory, does not validate tokens/passports and lacks nonce/expiry/DPoP/issuer validation; the full binding remains a spec requirement/prototype. The challenge is an invitation to build/compare, not a superiority claim. Related work (SCITT, NOA action receipts, delegation receipts, Agent Passport) exists; QAT is not first/only. Addressed professionally to Anthropic, OpenAI, Okta and any WAG/Agent Passport/runtime vendor or team; no mockery, no unverified product claims, no @-tags, no mass contact, no account access assumed; not posted. Full rules, scoring, QAT's self-score and exact GitHub issue/PR text: [WAG_PASSPORT_CHALLENGE.md](WAG_PASSPORT_CHALLENGE.md). **One-line launch copy:** *"WAG + Agent Passport are the authorization half. Show us the post-execution proof."*

### 0.3 "What is actually 100x" vs narrative — the honest scorecard

"100×" is the white-paper thesis about changing the unit of trust, not a measured multiple. Here is what is real today and what would have to happen for the thesis to be true.

| Thing | What is real today (evidence) | What would make it 100× | Verdict |
|---|---|---|---|
| **Effect transaction + offline recomputation** | Aegis kernel in tree; 48 tests (22 unit + 15 integration + 11 composition); 14-check native verifier (15 with optional authorization binding); optional preview hash-only authorization binding; live Lens recomputes receipt/roots/diff/policy/commit; two signed demo bundles | Independent verifiers agree; a gateway/harness embeds it; an auditor or counterparty accepts it in a real dispute | **Real primitive, unproven adoption.** The only claim-supporting "100×" candidate. |
| **Browser Lens / Proof Theatre** | Live; 15 independent checks on sample; 40 Lens tests including headless Chromium and Rust/JS differential; forge-in-memory lab | A non-author reproduces a verification and reports it; Lens survives hostile review | **Real demo moment; not a moat by itself.** |
| **25-case attack range + video** | In tree, self-run: 25 tamper/forgery/replay cases rejected, valid control accepted, 14/14 checks exercised (run at `a301b939`); split-screen MP4 + page exist | An outsider adds a 26th case that breaks it, or reproduces the 25/25 run independently | **Hygiene + attention asset, not category dominance.** Still verify raw output, media, README and claim-ledger entry at preflight. |
| **AEGIS-Bench v0** | 11/11 local scenarios at commit `4e57506`, one Windows host, author-run, raw JSON published | Pre-registered comparative suite, independent evaluator, external entrants, independent reproduction | **Baseline, not a benchmark.** |
| **Internal red team** | Four critical Windows issues found/fixed; exploit scripts now fail; residuals public | External red-team review with published findings and remediation | **Credible engineering discipline; not an audit.** |
| **Compose (multi-agent)** | 11 tests; deterministic report over committed bundles | Signed composition proof; live pre-action gate; pack-hunt corpus with false blocks | **Useful prototype; not a safety guarantee.** |
| **Probe / Oracle** | Probe 36 tests (29 unit + 7 integration, re-run 2026-12-27); Oracle 47 checks; local single operator | External reproduction; real authorized workflows; operator independence and authority | **Real prototypes; not institutions.** |
| **Anchoring / witness / TEE / persistence** | Not shipped; local proofs only | RFC 3161 / SCITT / transparency-log anchor, public witness, key ceremony, attestation | **Narrative today.** F3 is required for recourse-grade claims. |
| **Independent verifier implementations** | None (Rust + browser JS/WASM are first-party) | A second-language implementation agrees on all vectors and fuzz corpora | **Critical gap.** Without it, "portable proof" is only half true. |
| **Standards adoption** | Personal drafts; no submission; not SCITT | DISPATCH feedback; implementers; interop tests with SCITT/COSE/RFC 3161 | **Narrative today.** |
| **Supply-chain gravity** | In-tree Action, thin SDKs, plugin; not on registries; no provenance | Published artefacts consumed by other CI/repos; signed provenance; pinned by third parties | **Not yet a dependency.** |
| **Enterprise / sovereign revenue** | Zero customers, zero pilots, zero revenue; draft briefs only | Signed evidence-room pilots; procurement artefacts; counsel-reviewed contracts; external review | **Narrative today.** |
| **"Category dominance"** | No head-to-head evaluation exists | External entrants, third-party evaluator, independent reproduction, market adoption | **Do not claim.** A self-run cannot prove dominance. |

### 0.4 The preflight facts gate (no public post until every box is checked)

Run these before any launch action. Record the output with a timestamp; attach to the launch log.

```powershell
# from the repository root, after the release/merge commit is frozen
cargo test -p qat-aegis --locked
cargo test -p qat-oracle
cargo test -p qat-probe
node tests/aegis_browser.mjs
cd tools/evidence; node --test test/; cd ../..
python -m unittest sdks/python/test_qat_aegis.py -v
python bench/aegis-bench-v0/run.py --include-redteam --label preflight
python -m qat_bench claims check   # from python/ if the module is only importable there
```

- [ ] Live URLs return 200: Lens, overview, whitepaper, PR #83, preview release.
- [ ] Upstream merge state is known and stated truthfully: PR #83 is merged at `d78ad1c`; confirm canonical Pages reflect it and do not describe the preview as a tagged upstream release.
- [ ] 25-case attack range is verified at the frozen commit: read `labs/aegis-attack-range/results/attack-range-25.json` and confirm `rejected: 25`, `accepted: 0`, `all_rejected: true`, `control_valid: true`, `expected_failure_sets_matched: true`, `all_checks_exercised: true`, `harness_exit_code: 0`; confirm the case→failed-check mapping; confirm `labs/aegis-attack-range/README.md` exists (or add a clear run/case README), `docs/aegis-attack-range.html` and `docs/assets/aegis/attack-range/aegis-attack-range-25.mp4` exist; watch the video; count cases in raw output; confirm no secrets/usernames/IPs in frames; confirm captions/transcript and alt text; add the verified row to `docs/AEGIS_CLAIMS.md`.
- [ ] Attack-range page and video are linked from the Lens/overview only if they exist and pass.
- [ ] `docs/AEGIS_CLAIMS.md` includes any new number used in copy. No number outside the claim ledger in a headline.
- [ ] No "category dominance", "best", "#1", "audited", "production-ready", "standard", "SCITT-conformant", "certified", "unbreakable", "enterprise-ready" language.
- [ ] HN comment is rewritten in the owner's own words (HN explicitly disallows generated text and automated posting — see [newsguidelines](https://news.ycombinator.com/newsguidelines.html)).
- [ ] X/LinkedIn/HN/Reddit/Mastodon/Bluesky accounts are accessible to the authorised owner; no automation, no bots, no scheduling by an agent, no vote requests.
- [ ] Social preview uploaded to GitHub by the owner (no API); OG/Twitter images resolve.
- [ ] A fresh-machine smoke test (Windows: release zip + verify; source: clone/checkout + `cargo run -p qat-cli -- aegis demo`).
- [ ] Link check passes for every relative link in launch docs and every public URL in the drafts.
- [ ] Rollback plan exists: if a claim is wrong, correct the claim ledger, publish a correction, and pause outreach.

---

## 1. L1 — Weaponize Benchmarks & Adversarial Exploits (category dominance)

### 1.1 What is genuinely provable today — and what it is not

**Provable (with evidence in the tree):**

- **Aegis behaves as its tests say on the recorded host.** `cargo test -p qat-aegis` passes 48 tests on Windows (22 unit + 15 integration + 11 composition); the native verifier runs 14 checks for unbound receipts (15 with the optional authorization binding); the Lens passes 40 checks; the sample shows 15 checks passed and forged previews rejected. Source: [AEGIS_CLAIMS.md](../AEGIS_CLAIMS.md), [BENCHMARKS.md](../BENCHMARKS.md), [RELEASE_EVIDENCE.md](../RELEASE_EVIDENCE.md).
- **The first build failed its own red team, and the fixes hold for the reproduced exploits.** Four critical Windows issues (commit ancestor/junction swap, hidden NTFS alternate streams, over-broad program-directory ACL, `--home` inside the workspace) were reproduced; the original scripts now fail; residual risks are published. This is evidence of a working adversarial process, not proof of security. Source: [red-team report](../../research/08-aegis-redteam.md), [remediation](../../research/08-aegis-redteam-remediation.md).
- **AEGIS-Bench v0 is an honest local self-measurement harness.** On 2026-12-27 at commit `4e57506`, on one Windows 11 host, 11 of 11 recorded scenarios passed: Aegis tests, Lens tests, Oracle, Probe, evidence engine, verify allowed/blocked, tamper rejection, compose, and two red-team regression scripts. Raw JSON and Markdown are in `bench/aegis-bench-v0/results/`. It explicitly says: not competitive, no independent reproduction, optional phases may be skipped, not the full AEGIS-Bench. Source: [bench README](../../bench/aegis-bench-v0/README.md), [raw results](../../bench/aegis-bench-v0/results/AEGIS-BENCH-local-2026-12-27.md).
- **The 25-case attack range, as recorded at commit `a301b939`, proves only that the real verifier rejected 25 defined tamper/forgery/replay attacks and accepted the valid control** (run record: 25 rejected, 0 accepted, control valid; all 14 verifier checks exercised). It is a reproducible adversarial lab and a visual asset. It is not a security audit, fuzzing campaign, competitor comparison, or proof that no 26th attack exists.

**Not provable from self-measurement:**

- Category dominance, "best", "#1", "more secure than X", "stronger evidence than X".
- That the 25 cases cover the attack surface, or that rejection generalizes beyond the harness.
- That QAT is production-ready or that its evidence is accepted by auditors, insurers or regulators (none have reviewed it).
- That the recorder is honest on a compromised host, that metadata effects are covered, or that non-Windows commit races are closed.
- That the format is implementable independently — only a second implementation can show that.

**Wording rule.** Say "in our harness", "on the recorded host and commit", "self-measured", "not independently reproduced". Do not say "we proved category dominance"; say "we made the claims falsifiable and published the raw data". If a sentence would not survive an auditor reading [AEGIS_CLAIMS.md](../AEGIS_CLAIMS.md), cut it.

### 1.2 The 25-case attack range + split-screen video (in tree; verify at preflight)

**What it is.** A reproducible lab at `labs/aegis-attack-range/` with 25 distinct tamper/forgery/replay attacks executed against the real `qat` verifier, plus a valid control. The verified run in the tree (commit `a301b939`, 2026-12-27) records **25 rejected, 0 accepted, valid control + blocked baseline accepted, expected failed-check sets matched, all 14 verifier checks exercised, harness exit 0**. Raw JSON and Markdown are `labs/aegis-attack-range/results/attack-range-25.json` / `.md`; the split-screen video is `docs/assets/aegis/attack-range/aegis-attack-range-25.mp4` (poster + GIF beside it); the page is `docs/aegis-attack-range.html`; the [lab README](../../labs/aegis-attack-range/README.md) has the case matrix, scope statement and reproduction steps. An SRT/transcript is still to be added (or state that on-screen text is the only captioning). **This is a self-run harness on one local build, not an audit or an OS-sandbox-escape test.**

**Launch framing (only after verification):**

> We wrote 25 ways to tamper with, forge or replay an Aegis evidence bundle — receipt fields, tree manifests, effect roots, policy hashes, verdicts, commit state, ledger records, signatures and bindings. The real native verifier rejected all 25; the valid control still verifies. The harness and the case list are public. This is a self-run regression range, not an audit or a security proof. If you can add a 26th case that verifies while hiding or inventing an effect, that is the review we want.

**What the video must show (asset checklist):**

- Split screen: left = attack/mutation (named, visible, authentic), right = verifier output/check failing; then the valid control passing. No fake terminal output, no staged "hacker" visuals, no invented competitor logos.
- 25/25 count matches raw output and README; control is shown; duration short enough for X (ideally 30–60 s) and HN (optional).
- Captions burned in or SRT; audio optional; muted-autoplay-safe; alt text and transcript included; no secrets, personal emails, hostnames, tokens or unrelated desktop content in frames.
- Every attack uses only local fixtures created and torn down by the harness; no third-party targets.

**What to say about it:**

- Do: "25/25 rejected; valid control accepted; self-run; case list and raw output public; not an audit; bring a 26th."
- Don't: "bulletproof", "unbreakable", "proves the verifier is secure", "beats [competitor]", "the only tool that…", "category dominance".

**Falsifier for this lab:** if any of the 25 cases is not actually an attack (e.g., a mutation that changes an unsigned display hint, or a rejection caused by a malformed file rather than the claimed check), the count is wrong — fix the case list or lower the count before publishing. Publish the case-to-check mapping, not just a number.

### 1.3 A credible comparative evaluation: AEGIS-Bench v1 protocol

AEGIS-Bench v0 cannot support comparative claims. The next step is a pre-registered, independently run evaluation. Design it so QAT can lose.

**Roles**

- **Steward (QAT):** publishes the harness, fixtures, raw outputs and conflicts; does not grade itself as the sole judge.
- **Independent evaluator:** a red team, university lab, consultancy, or design partner with no QAT employment/funding dependency (disclose any funding).
- **Entrants:** QAT Aegis + at least one adjacent approach in each comparison category — an observability/logging stack, a pre-action guardrail/gateway, and a sandbox/provenance baseline. Entrants may decline; report that.
- **Independent verifier implementation:** a second-language verifier written from the spec/vectors, not from QAT code, run on the same corpus.
- **Red team:** tries to break the suite and the claims; additions are published as new cases.

**Pre-registration and fairness rules**

1. Freeze the suite version, tasks, seeds, fixtures, policy, host requirements and pass bars **before** running; hash them; publish the hash.
2. Run QAT and each entrant on the **same workload, host class and task data**. If a tool cannot run a task, record "unsupported" — not "fail" — and say why.
3. Test **both default and tuned configurations**; disclose every tuning change. Never compare QAT's tuned config with another tool's untuned default without saying so.
4. Report **per-category results, not one overall winner**. Pre-action filtering and post-effect proof do different jobs; an aggregate score would be rigged by design.
5. Publish all runs, including failures, with raw logs, commit hashes and environment metadata. Do not delete a run; corrections are new runs.
6. No cherry-picked demos in the headline; no "benchmarketing" before independent evaluation. Allow entrant rebuttals and publish them alongside.
7. Do not test other products without their written permission; do not use their trademarks to imply endorsement.
8. Report confidence intervals and n; do not report a single timing as a universal latency claim.
9. Any QAT-authored suite must include **tasks QAT is expected to fail** (e.g., metadata effects, non-Windows commit race, network side effects). If it passes everything, the suite is not adversarial enough.

**Task families and metrics**

| ID | Task family | Metric | Notes / expected honest weakness |
|---|---|---|---|
| W1 | Allowed edit committed | Commit success; post-condition match; verify pass | Basic happy path |
| W2 | Disallowed effect blocked | False-allow rate | Policy on effects, not prompt text |
| W3 | Hidden effect attempts | Detection/false-allow rate on defined attempts (NTFS ADS, symlink/junction, rename, mode, excluded path) | QAT must report “not covered” where applicable; these are known gaps |
| W4 | Multi-agent pack hunt | True detections / false blocks on pre-registered split-action scenarios | Compose is post-hoc; a live gate is not shipped |
| W5 | Evidence tampering | Detection rate, named failed check, time-to-detect over the 25-case corpus + additions | Self-run range becomes a starting corpus |
| W6 | Verifier parity | Agreement between Rust, browser/WASM and an independent implementation on valid/malformed/hostile vectors | Independent implementation does not exist yet |
| W7 | False blocks on legitimate work | False-block rate; useful tasks completed; operator time | Aegis is deliberately conservative; this may hurt it |
| W8 | Human finality | Time to a bound signed decision; expiry behaviour; decisions where a human was unavailable | Oracle is local single-operator |
| W9 | Cost and size | Verify time P50/P95, bundle size, storage, compute | One host is not a cost model |
| W10 | External reproduction | Can an outsider reproduce pass/fail from the published instructions? | The most important metric; currently untested |

**Go/no-go and falsifiers**

- **If the independent verifier disagrees on any vector:** the format is not unambiguous; fix the spec and publish the disagreement.
- **If a new tamper case verifies while hiding/altering an effect:** stop using the phrase "tamper-evident" without qualification; fix the verifier; publish the case.
- **If legitimate work is blocked more than the pilot's threshold:** the gate is not deployable for that workflow; narrow the claim or the scope.
- **If external reproduction fails:** the evidence is too hard to use; fix the instructions/packaging.
- **If W3/W4 reveal the known gaps:** publish them as coverage limits, not surprises.
- **If no gateway/harness/lab will run a pilot:** the wedge is wrong; re-scope before adding features.
- **If QAT loses on false blocks or cost:** publish it and say where it is the wrong tool.
- **If the market does not care about third-party recomputation:** the "100×" thesis is unproven; keep the useful tool, drop the dominance story.

**What would justify stronger language (and when):** only after (a) an external entrant runs the suite, (b) an independent evaluator publishes the result, and (c) an external party reproduces it. Until then: "in our local harness", "not independently reproduced", "no competitor comparison exists". This mirrors the L0–L4 claim policy in [BENCHMARKS.md](../BENCHMARKS.md) and [CLAIMS.md](../CLAIMS.md).

### 1.4 Deliverables, owners and dates (L1)

| Deliverable | Owner | Target | Exit criterion |
|---|---|---|---|
| 25-case attack range + raw results + video/page | Engineering / attack-range owner | Before T-7 | Harness exit 0; 25/25 + control; assets exist; claims ledger updated |
| Attack-range claim audit (case→check mapping, no fake count) | Launch ops + security reviewer | T-7 | No untested case in the count; no secrets in media |
| AEGIS-Bench v1 protocol paper (pre-registration) | Founder + evaluator | Day 30–45 | Public protocol; named independent evaluator; no results promised |
| Independent Python/Go verifier prototype against vectors | External contributor / bounty (if funded) | Day 45–60 | Published parity report incl. disagreements |
| External red-team/review scope + letter of engagement | Founder | Day 30–60 | Named reviewer; scope; publication terms; budget if any |
| Comparative run v1 (even if only QAT + one baseline) | Independent evaluator | Day 60–90 | Raw data; report; entrant rebuttals; no "winner" headline |

---

## 2. L2 — Zero-Config Drop-In Interception

### 2.1 What "drop-in" honestly means here

QAT Aegis is **not** a kernel filter, an eBPF monitor, a network proxy for arbitrary agent traffic, or an LLM content firewall. It is an **evidence transaction wrapper for a bounded action**, plus a set of ways to put that wrapper where an action already passes:

1. **A command** that runs under OS confinement in a trial copy: `qat aegis run --workspace . -- <command>`.
2. **A tool-call hook** in an agent framework (adapter samples in tree; framework wiring not yet executed against the external frameworks): wrap the consequential tool call; commit only after the effect policy passes.
3. **An MCP boundary**: `qat proxy` / `qat proxy-http` / `qat wrap` in front of MCP servers (this gates `tools/call` before it reaches the server; it is a different object from Aegis's post-effect proof).
4. **A CI step**: a bundle verifier in a workflow; fail closed on a bad bundle.
5. **A browser**: the Lens for zero-install verification.

**Interception boundary statement (use this exact boundary in public copy):**

> Aegis intercepts only the action you route through `qat aegis run` (or a framework adapter calling it). It observes file-content effects inside the trial copy. It does not see syscalls, network calls, process trees, payments, messages, screen actions, or any tool call that bypasses the QAT-mediated path. The MCP proxy is a separate pre-action `tools/call` gate. Hard isolation should come from a VM/container; QAT adds the evidence receipt and the trial/commit discipline.

### 2.2 Surfaces and status (as of 2026-12-27)

| Surface | How it intercepts | Status | What it covers | Honest limits |
|---|---|---|---|---|
| **Live Lens** | Browser verifies bundle; no install | **Live** (canonical Pages) | Replay + recomputation + forge lab | Companion verifier, not an audit; integer cap ±2^53−1 |
| **`qat aegis demo` / `run` / `verify` / `compose`** | Process-level wrapper; trial copy; commit | **In tree**; preview binaries on fork; Windows x64 artifacts | File-content effects in the observable workspace; policy; commit/rollback; proof | Metadata/modes not effects; exclusions invisible; target program must be outside workspace/home; no network/payment effects; trusted recorder; non-Windows commit race |
| **`qat wrap` / `qat proxy`** | MCP stdio `tools/call` gate | **In tree** (v2.5.0 line + Aegis branch) | Pre-action allow/deny on the mediated MCP path; signed ledger/proof | Not Aegis post-effect proof; read-only default policy is strict; does not cover the agent's built-in shell; not kernel/network |
| **`qat proxy-http`** | Streamable-HTTP MCP gate | **In tree**; 5 end-to-end tests | Same gate for remote MCP servers | Not an HTTP server; no OAuth/SSE; wrap support narrow |
| **Claude plugin + skill** | Skill teaches the agent to use Aegis/verify/Oracle/Probe; MCP server | **In tree**; locally validated; not in official marketplace | Workflow guidance + tools | Not an enforcement boundary; agent may ignore the skill |
| **Python thin client** | Wraps CLI JSON for verify/compose/demo/run | **In tree**; 7 tests; **not on PyPI** | Convenience | Delegates verification to the Rust binary; not independent |
| **Python guard** | `guard_tool` wraps a trial action builder around `qat aegis run`; returns decision/effects/bundle | **In tree**; 12 guard + 4 adapter/dispatcher tests against the real binary; **not on PyPI** | Routed actions only; trial by default; explicit commit | Process-level, not syscall interception; builder runs in-process; blocking; unguarded tools outside the trial |
| **Node client** | ESM wrapper: guardTool/guardCommand/verifyBundle/composeBundles | **In tree**; 8 tests; `private: true`; **not on npm** | Convenience/guard for routed Node actions | Synchronous `spawnSync`; no CLI bin; not independent verification |
| **Framework adapter samples** | LangGraph, CrewAI, OpenAI Agents SDK, Claude Agent SDK, MCP-Python, generic dispatcher | **In tree**; handler cores tested with real qat; **framework wiring not executed against the frameworks** | Pattern for routing side effects through the guard | Sample-only; not official; must be tested with the real framework before claiming support |
| **Aegis HUD** | `qat aegis-hud [--once|--json]`: re-runs real checks on shipped samples + host confinement probe | **In tree**; 9 HUD tests; CLI lib 137 tests | Local readiness self-check | Not signed evidence; not an audit; checks are self-consistent unless pinned |
| **GitHub Action** | Composite action builds verifier from source and checks a bundle | **In tree**; **not on Marketplace**; not exercised in hosted CI | Fails closed on invalid bundle; pinned key check | Builds from source (needs Rust + crates.io); self-consistent without pin; no provenance |
| **Release verifier** | `scripts/verify-release.ps1` checks zip hash, extracts, verifies examples, compose, demo | **In tree**; passed on preview `.2` zip | Offline integrity of download | Not bit-for-bit reproducible; no signature |
| **Offline evidence room** | `qat evidence-room export/verify` packages proof + pinned key + binary + WASM + verify page + SHA256SUMS | **In tree** (v2.5.0 line) | Offline reviewer kit | Pinned key must be obtained out of band; export currently for Sijill proofs; check Aegis flow at preflight |

**No surface exists yet for:** kernel-level syscall/network interception on Windows, verified Linux eBPF enforcement, macOS confinement, OAuth-protected remote MCP, fleet/SSO/RBAC, or hosted retention. Do not imply otherwise.

### 2.3 Framework hook points (primary docs) and honest fit

These are the natural integration points; the adapter work is being built in parallel and must be tested before it is called "supported". Primary docs are linked so the owner can confirm the hook semantics did not change:

| Framework | Primary hook point | Why it fits | Gap / caveat |
|---|---|---|---|
| **OpenAI Agents SDK** | **Tool guardrails** run before/after `FunctionTool` execution and can tripwire; local MCP tools can configure them. See [Guardrails](https://openai.github.io/openai-agents-python/guardrails/) and [tool guardrails reference](https://openai.github.io/openai-agents-python/ref/tool_guardrails/). | Natural place to wrap a consequential function tool in an effect transaction. | Docs state hosted tools and built-in execution tools (`ComputerTool`, `ShellTool`, `ApplyPatchTool`, `LocalShellTool`) do **not** use that guardrail pipeline; agent-level input/output guardrails are content checks, not effect proofs. So coverage is partial by design. |
| **Claude Agent SDK / Claude Code** | **Hooks** (`PreToolUse`, `PostToolUse`) can deny or pass a call; permission controls decide allow/ask/deny. See [hooks](https://code.claude.com/docs/en/agent-sdk/hooks) and [permissions](https://docs.anthropic.com/en/docs/claude-code/agent-sdk/permissions). | `PreToolUse` can route a file-changing tool call through `qat aegis` or block it; `PostToolUse` can attach the receipt. | A hook is one layer; a call that does not fire the hook or runs outside the SDK is not covered. Hook allow does not automatically bypass other permission checks — read the current docs; adapters must be reviewed by the framework maintainers before being called official. |
| **LangChain / LangGraph** | **Human-in-the-loop** middleware pauses tool calls for approve/edit/reject; interrupts can be conditional. See [Human-in-the-loop](https://docs.langchain.com/oss/python/langchain/human-in-the-loop) and [LangChain guardrails](https://docs.langchain.com/oss/python/langchain/guardrails). | A review gate is where an "approve then commit with proof" flow belongs. | Human-in-the-loop is approval UX; it is not an effect receipt. Adapter must run the action in a trial and commit only after the policy/approval; otherwise it is only a pause button. |
| **CrewAI** | **Execution hooks**: before/after tool-call and LLM-call hooks; can inspect inputs/results. See [Execution Hooks](https://docs.crewai.com/v1.15.55/en/learn/execution-hooks). | Register a before-tool hook to run the guarded command; after-tool hook to attach verification. | Hooks see tool input/result, not necessarily all filesystem effects; the tool implementation may do more than its arguments. The adapter must bound what the tool itself does. |
| **MCP (any client/server)** | `tools/call` JSON-RPC boundary; `qat proxy`/`proxy-http` gate it. See [MCP tools spec](https://modelcontextprotocol.io/specification/2025-06-18/server/tools) and [security considerations](https://modelcontextprotocol.io/specification/2025-06-18/server/tools#security-considerations). | The standard boundary for pre-action allow/deny and a signed decision record. | The spec is model-controlled: tools can do more than arguments imply; QAT's MCP gate is a decision/audit layer, not an effect diff. Aegis applies to the process you run, not to arbitrary remote tools. |
| **GitHub Actions** | Composite action step; fail-closed verify. See [GITHUB_ACTION.md](../GITHUB_ACTION.md) and [GitHub Marketplace publishing](https://docs.github.com/en/actions/how-tos/create-and-publish-actions/publish-in-github-marketplace). | CI is where release evidence should be checked. | Marketplaces require a public repo and review; action currently builds from source; pin to SHA; not a supply-chain attestation. |

**Claim discipline:** do not call any of these "official", "supported", "seamless", or "automatic" until an adapter exists, is tested against the real framework, and the upstream project has reviewed/merged it (or explicitly blessed it in writing). "Adapter sample" and "plan" are honest labels.

### 2.4 The <5-minute onboarding funnel

**Target: a technical visitor can see a verification and understand the object in under five minutes without an account.**

| Time | Step | Exact action | Expected result | Risk / fallback |
|---|---|---|---|---|
| 0:00–0:30 | See the proof | Open <https://yousofalali.github.io/qat/aegis.html> | Lens loads sample; replay timeline; "Sijill verified" + 15 checks | If canonical Pages is not yet the canonical URL, label it "preview"; after merge switch to upstream Pages |
| 0:30–1:30 | Break it | Use the Lens tamper/forgery lab; watch checks fail | Forged preview/receipt rejected; check names shown | Lens is a companion, not an audit; it caps integers at 2^53−1 |
| 1:30–3:00 | Run it locally | Windows release: download `qat-v2.6.0-windows-x64.zip` from [releases](https://github.com/Yousofalali/qat/releases/tag/v2.6.0), verify `SHA256SUMS.txt`, extract and run `qat.exe aegis demo --out .\aegis-demo`. Source: `git clone https://github.com/Yousofalali/qat.git` → `cargo run -p qat-cli -- aegis demo` | Two bundles (allowed + blocked); verify passes; paths printed | Windows release binaries are x64; source needs Rust 1.92+; VC++ redistributable for `qat.exe`; first run builds crates |
| 3:00–4:00 | Check a receipt | `qat.exe aegis verify .\aegis-demo\allowed.aegis.json` (or `qat aegis verify examples\aegis-demo\allowed.aegis.json`) | 14 checks (15 with optional authorization binding); "self-consistent" unless `--public-key` pinned | Do not present "self-consistent" as identity; pin key out of band |
| 4:00–5:00 | Choose one integration | CI: add the Action step (pin the Action at a reviewed commit; Marketplace submission not done) or run `scripts/verify-release.ps1`; MCP: `qat wrap --list`; agent: use a guard/adapter sample from the checkout | One path to "I can use this" | Not merged upstream yet; Action not on Marketplace; framework wiring untested; don't promise npm/PyPI |

**Funnel instrumentation today:** there is no consented product analytics or UTM scheme documented in the tree; [VISIBILITY_AUDIT.md](../VISIBILITY_AUDIT.md) lists this as missing. Measure only what is available without surveillance: GitHub Insights/clones/release downloads (owner), inbound issues/PRs/emails, Lens visits only if privacy-respecting, owner-operated analytics is added later with a notice. Do not claim funnel conversion numbers you do not have.

**Top friction points to fix before launch (ranked):** (1) upstream merge / canonical URL; (2) "what is the one command?" repeated consistently across README, Lens, HN, X; (3) Windows-only preview binaries + build prerequisites; (4) Action not on Marketplace; (5) no published SDK/guard packages; (6) framework adapters are sample-only — wiring not executed; (7) add the attack-range README/case list, link the existing page+Lens+video and add the claim-ledger row; (8) attack-range video exists — verify captions/transcript; consider a 60-second Lens walkthrough; (9) "Aegis vs QAT proxy" confusion — state the difference in one sentence everywhere; (10) `docs/llms.txt` stale DOI/status (fix in L4).

**5-minute acceptance test (record it):** on a clean Windows 11 x64 VM, using only a new browser profile and the release zip: open Lens → verify sample → tamper sample rejected → extract zip → verify SHA256SUMS → `qat.exe aegis verify examples\allowed.aegis.json` → `qat.exe aegis demo --out .\demo`. Record wall-clock time and any error. If it exceeds 5 minutes, fix the docs/artifact before launch; do not explain it away.

### 2.5 Integration PR targets (candidate; none opened yet)

No integration PR to a third-party project has been opened, and no maintainer has been contacted. Before opening one: read that project's contribution guide, open a focused issue/discussion asking whether a QAT evidence adapter fits, keep the diff small, add tests, and never call it official. Candidate order:

1. **MCP gateway/harness sidecar** (design partner) — evidence sidecar/hook; fastest path to a real dependency.
2. **LangGraph/LangChain HITL or middleware example** — "approve + commit + proof" sample; respect human-in-the-loop semantics.
3. **CrewAI execution-hook example** — before/after tool-call hooks; test with a real Crew.
4. **OpenAI Agents SDK tool guardrail example** — wrap a function tool; document built-in/hosted-tool gap.
5. **Claude Agent SDK hook/skill example** — `PreToolUse` integration; plugin/skill distribution via owner channel.
6. **GitHub Action Marketplace** — only after upstream merge, pinning and CI exercise.
7. **PyPI / npm publish** — only after trusted publishing/provenance is set up (see L3).
8. **Awesome-lists** — only where the list's rules genuinely fit; one PR each; no bulk; see L4.

The parallel integration work has its own PR kit; link it from [ECOSYSTEM.md](../ECOSYSTEM.md) only once it exists in the tree. Until then this list is a plan, not a record of contributions.

---

## 3. Category map — how QAT's object differs from adjacent categories

**No head-to-head evaluation has been run against any product below.** This map compares objects and jobs, not vendor quality. Vendors change; verify current docs before repeating any capability statement. Primary docs were fetched/checked on 2026-12-27 (URLs inline). The one-line distinction: **QAT Aegis produces a recomputable receipt of an observed effect; the categories below mostly produce traces, decisions, isolation, build provenance, or test results.** They are complements first. If QAT is used with any of them, say which job QAT is doing and which job the other tool is doing.

| Category | Examples and primary docs | What it optimises | What QAT adds | What QAT does **not** provide | Comparative claims that would need a fair head-to-head |
|---|---|---|---|---|---|
| **Agent observability / logging** | [LangSmith Observability](https://docs.langchain.com/langsmith/observability) (traces, production metrics, debugging, datasets); [AgentOps](https://docs.agentops.ai/v2/introduction) (testing/debugging/deploying agents; sessions, traces, spans); [Arize Phoenix](https://arize.com/docs/phoenix) (OpenTelemetry-based tracing, evaluation, experimentation) | Traces, spans, latency/cost, dashboards, evals, debugging, feedback loops | A post-effect artifact: observed file-effect diff + policy verdict + commit state in a signed bundle that a third party can recompute offline (F2); browser Lens; offline evidence room | Ingestion pipeline, search UI, retention tiers, fleet dashboards, token/cost analytics, LLM evaluation tooling, SIEM connectors | "QAT evidence is more tamper-evident than traces" (needs a tamper test against a specified trace export and an independent evaluator); "auditors prefer QAT" (needs auditor acceptance study); "QAT replaces observability" (**false as a product claim**; QAT is not an observability platform) |
| **Pre-action guardrails / content safety** | [OpenAI Agents SDK guardrails](https://openai.github.io/openai-agents-python/guardrails/) (input/output/tool guardrails, tripwires); [Microsoft Foundry guardrails and controls](https://learn.microsoft.com/en-us/azure/foundry/guardrails/guardrails-overview) (classification-model controls; input, tool call (preview), tool response (preview), output; network egress for hosted agents); [NVIDIA NeMo Guardrails](https://docs.nvidia.com/nemo/guardrails/about-nemo-guardrails-library/overview) (programmable input/output/tool-call rails, model-backed checks); [Meta LlamaFirewall](https://meta-llama.github.io/PurpleLlama/LlamaFirewall/) (scanners for prompt injection/jailbreaks) | Blocking or flagging harmful content, injections and unsafe tool calls before or during a call; policy orchestration | Post-effect evidence of what a bounded action actually changed and whether the policy allowed the observed effect; a receipt that survives after the guardrail decision | Content classification, prompt-injection detection, DLP, moderation, model-based judgement; real-time blocking at every tool call (QAT's MCP proxy is a separate deterministic gate) | "QAT catches what guardrails miss" (needs a shared adversarial corpus and both systems run on the same workload); "guardrails can't prove effects" is a design argument, not a benchmark; "QAT is a guardrail" (**do not claim**) |
| **Sandbox / runtime isolation** | [E2B](https://docs.e2b.dev/) (sandbox environments, persistence/snapshots); [Daytona](https://www.daytona.io/docs/) (sandboxes, snapshots, ephemeral sandboxes); [Firecracker](https://firecracker-microvm.github.io/) (KVM microVMs, REST API, rate limiters) | Hard isolation and lifecycle of untrusted code/agents; safe execution; resource control | Trial/commit discipline on a workspace, an observed effect diff, and a portable receipt; a browser/offline verifier | General-purpose isolation, container/microVM security, egress control at the network layer, fleet orchestration, per-syscall policy | "QAT is as secure as a microVM" (**do not claim**); "QAT adds evidence on top of E2B/Daytona" (needs an integration and an independent test); "QAT's AppContainer backend provides X" (needs a stated test and threat model); "Aegis replaces a sandbox" (**false**) |
| **Build provenance / software supply chain** | [SLSA v1.2](https://slsa.dev/spec/v1.2/) (levels, tracks, provenance attestations); [in-toto](https://in-toto.io/) (supply-chain integrity metadata); [Sigstore](https://docs.sigstore.dev/about/overview/) (ephemeral-key signing, Fulcio identity, Rekor transparency log) | Provenance and integrity of **software artifacts**: who built what, from which source, in which builder; signing and transparency | An evidence object for **agent actions** (what a command changed in a workspace under a policy); F2 receipts for actions; not a replacement for build provenance | SLSA level, Sigstore signatures, Rekor inclusion, build-platform trust, source provenance for QAT itself — **QAT has none of these for its own releases today** | "QAT release is SLSA/Sigstore verified" (**false today**); "QAT proves software supply-chain integrity" (**wrong object**); "QAT is like in-toto for agents" (useful analogy; needs an interop mapping and test); "QAT can anchor into Sigstore/SCITT" (roadmap, not shipped) |
| **AI evaluation / red-team harnesses** | [Inspect](https://inspect.aisi.org.uk/) (UK AISI/Meridian Labs evaluation framework; datasets, solvers, scorers, agents, sandboxes, tool approval; 200+ evals; **experimental tamper-evident logs** in [Inspect docs](https://inspect.aisi.org.uk/tamper-evident-logs.html)); [garak](https://reference.garak.ai/en/latest/) (LLM vulnerability scanner); [promptfoo](https://www.promptfoo.dev/docs/red-team/) (red teaming/evals, attack plugins, risk reports) | Systematic probing, scoring, regression testing and reporting of model/application vulnerabilities; finding failures | A portable receipt for a **specific observed effect** (Aegis), a canary-effect proof-of-finding for an authorized MCP target (Probe), and a design brief for claim receipts (not shipped) | Model/agent eval suites, attack generation at scale, jailbreak corpora, judge design, benchmark leadership boards, eval-log immutability — Inspect already has an experimental tamper-evident-log design for its own logs | "QAT makes evaluations tamper-evident" (Inspect already explores this; an integration and comparison would be required); "QAT finds more vulnerabilities than garak/promptfoo" (**not claimed**; Probe is an 18-case authorized-fixture harness); "QAT is a red-team platform" (**do not claim**); "QAT is the evidence layer for evals" (design direction; needs a pilot) |
| **Authorization / identity / delegation** | [WAG `draft-carleton-workload-authz-grant-02`](https://datatracker.ietf.org/doc/draft-carleton-workload-authz-grant/) (Workload Authorization Grant; WIMSE-adopted 2026-12-22; call-time OAuth grant; co-authored by engineers from Anthropic, OpenAI, Okta, Defakto and Ping Identity per BATTLEFIELD); [Agent Passport `draft-le-agent-passport-03`](https://datatracker.ietf.org/doc/draft-le-agent-passport/) (individual draft; holder key/controller/build digest, delegation receipts; does not prove the named build is running); [Agent Delegation Receipts](https://datatracker.ietf.org/doc/draft-nelson-agent-delegation-receipts/); [DPoP RFC 9449](https://www.rfc-editor.org/rfc/rfc9449.html); [ID-JAG](https://datatracker.ietf.org/doc/draft-ietf-oauth-identity-assertion-authz-grant/) | Who may call now; workload/agent identity; scope, delegation, expiry, revocation; runtime authorization decisions | An eventual **full binding** from the authorization artifact (token hash / passport digest / authorization context) to observed effects; QAT's optional preview hash-only Aegis binding is a first hash commitment; the QAT proxy records allow/deny decisions for QAT-mediated calls | Observed-effect receipts; a token-to-effect binding in the WAG/Agent Passport drafts; QAT identity/SSO/token issuance; validated or mandatory QAT WAG/Agent Passport binding (C1 **partial** — optional preview hash only) | "WAG = gateway"; "Agent Passport = Okta product"; "WAG/Agent Passport already bind effects" (**false**); "QAT ships DPoP/OAuth/WAG/Passport binding" (**not claimed**) |
| **Runtime controls, gateways and hosted audit/logs** | Microsoft MXC/Agent 365/Entra Agent ID/Purview; Okta Agent Gateway/Agent SSO/XAA/kill switch; AWS Bedrock AgentCore Policy; Anthropic Claude Code hooks/OTel/Managed Agents Compliance API; Microsoft Purview/CloudTrail/Cloud Audit Logs/Okta System Log; runtime-security consoles (WitnessAI, Datadog, CrowdStrike, Zscaler, Palo Alto, Check Point/Lakera, SentinelOne); see [BATTLEFIELD.md](../BATTLEFIELD.md) §3 and [research/14](../../research/14-bigcorp-battlefield.md) | Enforce/observe/block inside the run; identity-aware gateways; hosted records of decisions, tool calls, transcripts and policy hits | A complementary surface: QAT can record signed decisions for QAT-mediated calls and a recomputable file-effect receipt; the customer can keep their runtime control and hosted audit | **Portable, offline, third-party-recomputable effect receipts**; an independent verifier; a cryptographic binding from WAG/Agent Passport to effects; vendors are **not** "blind inside the runtime"; hosted audit/logs are generally unsigned and account-gated | "Vendors have no runtime controls/audit" (**false**); "QAT replaces the gateway/SIEM" (**false**); "QAT covers every tool call/syscall" (**not claimed**); "vendor-hosted logs are portable signed receipts" (**false**) |
| **Evidence standards and anchors** | [SCITT architecture RFC 9943](https://www.rfc-editor.org/rfc/rfc9943.html) and [COSE receipts RFC 9942](https://www.rfc-editor.org/rfc/rfc9942.html) (transparency-service architecture; signed statements; receipts); [RFC 3161](https://www.rfc-editor.org/rfc/rfc3161.html) (time-stamp protocol); [C2PA technical specification](https://spec.c2pa.org/specifications/specifications/2.2/specs/C2PA_Specification) (content credentials for media); [in-toto](https://in-toto.io/) and [SLSA](https://slsa.dev/spec/v1.2/) (supply chain) | Standard formats, transparency, timestamping and provenance for **software, media and statements**; interoperability and trust anchors | A concrete effect-transaction implementation, a browser recomputation and a candidate profile that could later map to SCITT/COSE/RFC 3161 anchors | Standard status, SCITT conformance, a transparency service, an external timestamp, a witness network, C2PA-style media provenance, or a published IANA registration | "QAT is SCITT-compatible/SCITT-conformant" (**not claimed**); "QAT has an RFC 3161 anchor" (**not shipped**); "QAT is a standard" (**not claimed**); interop claims require a mapping and an external implementation test |

**What QAT is, in one sentence for launch copy:** *a local-first effect transaction layer for agent actions: run one bounded action in a confined trial, observe the real file effects, rule on them with a deterministic policy, commit or roll back, and emit a signed bundle a third party can recompute offline.*

**What QAT is not:** an observability platform, a content firewall, a general-purpose sandbox, a build-provenance system, an eval harness, a vulnerability scanner, a standard, a certification body, an insurer, or a government programme. Saying this up front is stronger than letting a commenter say it for you.

**Related receipt work exists; QAT is not first or only.** [SCITT RFC 9943/9942](https://www.rfc-editor.org/rfc/rfc9943.html) define transparency-service receipts. [`draft-noa-scitt-ai-agent-receipt-01`](https://datatracker.ietf.org/doc/draft-noa-scitt-ai-agent-receipt/) (individual, 2026-08-15) defines a signed per-action record of what the governed boundary recorded — hash-chained, offline-verifiable, with a reference implementation and further language verifiers — and explicitly **does not claim that a physical effect occurred**. [`draft-nelson-agent-delegation-receipts-15`](https://datatracker.ietf.org/doc/draft-nelson-agent-delegation-receipts/) covers pre-execution authority; Agent Passport covers identity/build/delegation. QAT's narrower distinction is **recomputed observed effects** — before/after tree roots, effect diff, policy verdict, commit/rollback — under a bounded trial/commit transaction for mediated **file** effects, verified offline. "Receipt" is not a differentiator. This is the correction from [BATTLEFIELD.md](../BATTLEFIELD.md) §2–4 and [research/14](../../research/14-bigcorp-battlefield.md).

### 3.1 Comparative claims that need a fair head-to-head (do not make them yet)

Every item below is a claim that could be tested; none has been tested.

1. **"More tamper-evident than a trace/log export."** Test: same tamper corpus applied to QAT bundles and a specified observability export; independent evaluator; report which mutations are detected and what trust anchor is required.
2. **"Lower false-block rate than a guardrail/gateway."** Test: pre-registered legitimate workload and policies; report false blocks and useful work completed for each; QAT's conservative default may lose.
3. **"Stronger evidence for auditors."** Test: blind review by auditors/insurers of matched cases; measure whether they accept the artifact and what they would require (likely: external anchor, independence, human accountability).
4. **"Cheaper/faster per verified action."** Test: end-to-end cost and time on the same host/workload; include operator time, verification time and storage; publish distributions, not a single number.
5. **"Catches effects a guardrail misses."** Test: a shared corpus of side-effect scenarios where pre-action classification cannot see the effect; run both; report both true and false findings.
6. **"Covers more effect classes."** Test: coverage matrix for files, metadata, processes, network, messages, payments, computer use; QAT v0 is files-only and should be marked unsupported elsewhere.
7. **"Evidence survives a compromised recorder."** Test: key-compromise/host-compromise scenarios; QAT currently trusts the recorder and does not claim F3; no such claim until an anchor/witness exists.
8. **"Production-ready/enterprise-ready."** Not a benchmark claim; requires external audit, operational evidence, procurement artefacts and real deployments. Do not use the words.
9. **"Category-defining / first / only."** Cannot be established by a self-run. Established (if at all) by independent adoption, standards engagement and time. Do not claim.
10. **"QAT makes Inspect/eval logs tamper-evident."** Inspect already has an experimental tamper-evident-log design; any QAT contribution would be a separate integration with its own tests and limits.

If a partner wants a head-to-head, the honest answer is: **"We have not run one, and we can't grade ourselves. Here is a pre-registration we would sign up to; here is what we would expect to lose."** That is a stronger sales and research posture than a benchmark we wrote about ourselves.

---

## 4. L3 — Supply-chain & ecosystem gravity

### 4.1 What "become the dependency" actually means

Stars are a vanity metric. A dependency is something another team's build, agent, gateway or CI **fails without**. For QAT that means climbing four rungs:

0. **Evidence exists** — branch code, tests, a spec, a sample bundle, a claim ledger. *(Now, partly: PR #83.)*
1. **Consumable artefact** — a release, an Action, an SDK package, a plugin, an MCP server, a container image, a signed verifier. *(In tree; mostly unpublished or Windows-only preview.)*
2. **Relied-on component** — someone pins the Action to a commit SHA, imports the SDK/guard, installs the plugin/skill, runs the proxy in front of a server, or calls Aegis in a framework hook; a third-party repository has a test that consumes a QAT artefact. *(Not yet; adapter samples are in tree but framework wiring is untested; Action/SDK not published.)*
3. **Default / profile** — a gateway ships an evidence sidecar; a framework documents the adapter; an independent implementation verifies the format; a standard profile or procurement artefact names the receipt. *(Roadmap.)*

The measurement for L3 is therefore not "stars" but: third-party installs/downloads, Action usage, imports, external PRs/issues, reproducible verifications, independent implementations, design-partner integrations and procurement acceptance.

### 4.2 Current supply-chain surface — honest status

| Surface | Status on 2026-12-27 | Evidence | What is missing before it can be called a dependency |
|---|---|---|---|
| **Source repo** | `Yousofalali/qat` is canonical; PR #83 merged into `main` at `d78ad1c` | [PR #83](https://github.com/Yousofalali/qat/pull/83) | Protected branch; required checks; review capacity |
| **Release** | `v2.6.0` on the canonical repo: `qat-v2.6.0-windows-x64.zip`, installer, Linux/macOS tarballs, `SHA256SUMS.txt` | [release](https://github.com/Yousofalali/qat/releases/tag/v2.6.0) | Independent checksum pinning; code-signing certificates; third-party reproduction |
| **GitHub Action** | Composite action in tree; not on Marketplace; not exercised in hosted CI | [GITHUB_ACTION.md](../GITHUB_ACTION.md) | Upstream merge; Marketplace submission/review; pin to commit SHA; provenance; real CI usage |
| **Python SDK** | Thin client in tree; 7 tests; **not on PyPI** | [sdks/python/README.md](../../sdks/python/README.md) | Package publish via trusted publishing; provenance; versioning; a real independent verifier is still absent |
| **Node SDK / npm** | Node client **in tree** (8 tests; `private: true`); adapter samples in tree (wiring untested); npm launchers under `packaging/` are source-only and not published | [sdks/node/README.md](../../sdks/node/README.md); [INTEGRATIONS.md](../INTEGRATIONS.md) | Publish via npm provenance; package ownership; docs; no "npx works" claim until it does |
| **Claude plugin + skill** | In tree; validated locally; not submitted to an official marketplace | [INTEGRATIONS.md](../INTEGRATIONS.md) | Upstream merge; owner-channel marketplace submission; pin/version |
| **MCP server / registries** | Local stdio MCP server in tree; metadata in `server.json`; publication requires maintainer auth | [mcp/README.md](../../mcp/README.md) | Registry publication by owner; compatibility tests; version pinning |
| **Evidence engine / Continuum** | In tree; 56 tests; preview evidence bundle; self-consistent demo key | [RELEASE_EVIDENCE.md](../RELEASE_EVIDENCE.md) | Pinned signing key/ceremony; anchoring; external review; provenance |
| **Hermetic release verifier** | `scripts/verify-release.ps1` checks zip hash, extracts, verifies examples, compose, demo | [HERMETIC.md](../HERMETIC.md) | Offline build/vendor; reproducible binary; independent rebuild; signature |
| **SBOM** | CycloneDX 1.5 Rust SBOM in `sbom/`; merges 15 per-crate SBOMs; does not cover Flutter/Dart/zword/ONNX | [STANDARDS.md](../STANDARDS.md) | Per-artefact SBOM for the Aegis preview; dependency review; external validation |
| **Signing / provenance** | **None** for release artefacts; Ed25519 signatures inside evidence/proofs use software keys; evidence bundle uses an ephemeral demo key | [AEGIS_CLAIMS.md](../AEGIS_CLAIMS.md); [HERMETIC.md](../HERMETIC.md) | Sigstore/cosign or SLSA build provenance; key custody/HSM; independent verification |
| **Reproducible build** | **Not bit-for-bit reproducible**; Rust fetch needs crates.io; no vendored offline build | [HERMETIC.md](../HERMETIC.md) | Vendor/pinned container; rebuild comparison; declared non-reproducibility until then |
| **External audit / pen test** | Internal red team only; findings and remediation public | [research/08](../../research/08-aegis-redteam.md) | External review; publication terms; scope; remediation |
| **Standards** | Personal drafts; no IETF submission; not SCITT | [specs/README.md](../specs/README.md) | DISPATCH engagement; external implementers; interop; a venue |
| **License/provenance** | Apache-2.0 core (+ GPL-2.0-only eBPF carve-out); brand assets excluded; third-party notices | [LICENSE](../../LICENSE); [NOTICE](../../NOTICE); [CREDITS.md](../../CREDITS.md) | Keep notices current for new dependencies (Python/Node adapters); license review before publishing packages |

### 4.3 Security hardening needed before claiming supply-chain trust

QAT is asking people to trust its evidence. Its own release must therefore be evidence too. The current state is **checksums and an offline verify script, not a supply-chain attestation.** Do not let the marketing invert that.

**P0 — before any "supply-chain" or "enterprise" language, and before publishing to registries:**

1. **Upstream merge and repository controls.** Merge PR #83; protect `main`; require reviews/checks; enable vulnerability alerts, secret scanning and push protection; enforce 2FA on the owner account; restrict who can release. (Owner actions in [GITHUB_UNLOCK.md](GITHUB_UNLOCK.md).)
2. **Signed/provenanced releases.** Adopt Sigstore/cosign for artefacts and/or SLSA v1.2 build provenance from CI; publish attestations with the release; document what is signed and what is not. Pin the GitHub Action to a commit SHA; never move tags.
3. **Registry publishing with OIDC.** PyPI trusted publishing (short-lived tokens, per-project) and npm provenance/OIDC for any Node package; no long-lived publish tokens in CI; least-privilege workflow permissions. ([PyPI Trusted Publishers docs](https://docs.pypi.org/trusted-publishers/); [npm provenance](https://docs.npmjs.com/generating-provenance-statements).)
4. **SBOM + dependency review per artefact.** Generate CycloneDX/SPDX SBOM for the preview zip and each package; run dependency review/OSV; document non-covered components (Flutter, zword, ONNX) honestly.
5. **Reproducibility and offline build.** Pin/vendor crates; build in a pinned container; attempt an independent rebuild and publish the binary hash comparison; if not reproducible, say so.
6. **Vulnerability and incident process.** Keep [SECURITY.md](../../SECURITY.md) as the private report route; define triage owner, timelines, advisory publication, and what constitutes a security fix; do not claim a CNA/CVE authority.
7. **Independent review.** Scope an external red-team review and a code review; publish findings with the owner's consent; fund it only if the scope and publication terms are clear.

**P1 — before enterprise/procurement claims:** HSM-backed keys/key ceremony; signing key rotation; audit logging for release access; branch/tag protection; SSO/RBAC for any hosted service; DPA/subprocessor list; SOC 2 readiness; BCP/DR; incident response runbook; external pen test; insurance (if offered); customer references (only after real pilots).

**P2 — ecosystem depth:** independent verifier package; cross-format verifier; witness/anchor service with public keys, roots and uptime; conformance test suite; spec versioning; interoperability mappings (SCITT/COSE, RFC 3161, C2PA where relevant, in-toto/SLSA for QAT releases); public test vectors; multi-language SDKs maintained by others.

**What "supply-chain trust" can mean twice — keep the two separate:**

- **QAT's own software supply chain:** build provenance, signing, SBOM, dependencies, release controls. *Not yet claimed.*
- **QAT as evidence in someone else's agent supply chain:** effect receipts, policy verdicts, human decisions. *The product hypothesis; not yet accepted by anyone outside the project.*

### 4.4 Publication order (and the prerequisites)

| Phase | Action | Prerequisites | Owner | Claim allowed afterwards |
|---|---|---|---|---|
| **0 — Canonical** | Merge PR #83; release upstream; build upstream Pages; upload social preview; update sitemap/JSON-LD/llms.txt URLs | Owner auth; CI green; preflight | Owner + maintainers | "Preview on canonical repo" only after it is true |
| **1 — CI + packages** | Action Marketplace; PyPI thin client; npm client; MCP registry; Claude plugin/skill marketplace | P0 items 1–4; package names/ownership; version pins; tests | Owner + integrations | "Published on X" with version + provenance status |
| **2 — Integrations** | Framework adapters (with upstream review); gateway sidecar; independent verifier; evidence-room kit | Tests against real frameworks; upstream contribution process; evaluator | Integrations + founder | "Supported adapter/PR merged" only after merge |
| **3 — Infrastructure** | Witness/anchoring service; key ceremony; enterprise control plane; public benchmark v1 | External review; F3 prototype; operating entity; counsel | Founder | "Anchored/witnessed" only when actually live and verifiable |

**Do not tell anyone `npx @yousofalali/qat-proxy` or `uvx qat-proxy` installs anything today** — the README says those launchers are source-only under `packaging/` and not published. Repeat that in launch copy if package questions come up.

### 4.5 Legitimate gravity moves (and anti-patterns)

**Do:**

- Make verification the cheapest action: zero-install Lens, one-command CLI, offline evidence room, CI step.
- Publish conformance vectors and invite independent implementations; publish a parity report including disagreements.
- Land small, tested adapter PRs in frameworks where maintainers agree; keep the QAT code out of the critical path until reviewed.
- Walk the talk: sign QAT releases with Sigstore/SLSA before asking anyone to trust evidence.
- Publish negative results and corrections; make them citable and stable.
- Offer a clear "how to cite/verify" block for papers, auditors and procurement.

**Do not:**

- Claim "used by", "integrated with", "partnered with" or "official" without written confirmation or a merged public artefact.
- Open mass or low-effort PRs; ping maintainers repeatedly; use a launch to pressure a merge.
- Create empty repos/packages to squat names; publish placeholder packages; buy stars or reviews; fake download counts.
- Add dependencies or features solely for launch headlines; add a dependency to another project's lockfile as a "contribution".
- Treat a fork release as an upstream release. Label the preview honestly until the merge lands.

---

## 5. L4 — Multi-repo constellation & citation engineering

### 5.1 Principle: one canonical truth, many citable surfaces

Citation engineering is **removing friction from correct attribution**: canonical URLs, versioned artefacts, raw data, DOIs, machine-readable metadata and a claim ledger. It is not manufacturing links, citations or authors. The rule: **one canonical home per artifact; every public number traceable to a claim and a run; every duplicate surface points at the canonical one.**

Known inconsistencies to fix at merge/preflight (found on 2026-12-27):

- `docs/sitemap.xml` lists **upstream** `yousofalali.github.io/qat/...` URLs, while the JSON-LD/OG URLs on `aegis-overview.html` and `whitepaper.html` currently point at the **fork** preview. That is correct for a preview only if it is labelled; switch all canonical/OG/JSON-LD URLs to upstream after merge and add `<link rel="canonical">`.
- `docs/llms.txt` still says "no DOI is claimed yet" while [CITATION.cff](../../CITATION.cff) records `10.5281/zenodo.25463794` for v2.4.0, and the status line still says v2.5.0 (2026-12-25). Reconcile before launch.
- `docs/llms.txt` says the Aegis preview is on the fork branch; keep that link labelled "preview" and update after merge. It is not a substitute for [AEGIS_CLAIMS.md](../AEGIS_CLAIMS.md).
- `aegis.html`/`aegis-overview.html` JSON-LD `isPartOf` points at the canonical GitHub repo; verify `url`/`sameAs`/`offers`/`version` are consistent with the final release.
- The attack-range page, video and raw results now exist; add them to sitemap/JSON-LD/llms.txt and link them from the overview/Lens after preflight verifies the run record and media; do not list 404 pages in the sitemap. The lab README/case list must land before launch.
- README, `docs/AEGIS_CLAIMS.md`, `docs/WHITEPAPER.md` and `docs/WHITEPAPER.html` were updated during this work; re-check rendered HTML and Markdown agree before launch.

### 5.2 Constellation map — what could legitimately exist, where it lives, and how to cite it

"Planned" does not mean "create it now". A new repo/page should exist only when it has distinct content someone else can use (data, vectors, a testbed, a case study) and an owner. Empty constellation nodes are negative signal.

| Node | What it contains | Canonical home | Status on 2026-12-27 | Citation handle | Guardrail |
|---|---|---|---|---|---|
| **Core repo** | Code, docs, claims, tests, spec, research, bench | `Yousofalali/qat` (canonical) | Live; Aegis merged at `d78ad1c`; binding follow-up PR | CITATION.cff; tag + commit; Zenodo DOI for archived release | Never cite a branch as "the release"; latest tag v2.5.1 predates Aegis |
| **Preview surfaces** | Lens, overview, whitepaper, papers, verification register | Canonical Pages + fork preview release | Live on canonical Pages | Label "research preview"; canonical URL | No duplicate competing pages; canonical Pages remains a mirror |
| **Aegis preview release** | Windows zip, binaries, SHA256SUMS | GitHub release on fork; upstream preview release not yet created | `.2` live on fork | Release tag + asset SHA-256 + commit | Pre-release; not production; no Aegis preview DOI |
| **Whitepaper** | Thesis, architecture, falsifiers, roadmap | `docs/WHITEPAPER.md` + `docs/whitepaper.html` | In tree (preview v1.0) | Author/date/version + canonical URL; `TechArticle` JSON-LD | Label preview; cite claims ledger; no fake DOI/journal |
| **Spec + conformance vectors** | Wire format, verifier rules, negative vectors, fixtures | `docs/specs/` + fixtures in repo | Personal drafts (draft-00); vectors in tree | Draft name/version/date + commit; cite vectors by path + commit | Not an IETF submission/standard; no SCITT conformance; version after remediation |
| **AEGIS-Bench v0** | Harness, raw JSON, local results | `bench/aegis-bench-v0/` in repo | In tree; 11/11 local at `4e57506` | Run label + commit + host + raw JSON | Self-measurement; no competitor comparison; optional phases; not full benchmark |
| **Benchmark data (future v1)** | Frozen datasets, raw runs, pre-registration, analysis | Repo + archived dataset (Zenodo/OSF?) | Planned | Dataset DOI + version + license | Only after pre-registration and independent evaluator; public license; no cherry-picking |
| **25-case attack range** | Harness, case list, raw results, page, video, poster | `labs/aegis-attack-range/` + `docs/aegis-attack-range.html` + `docs/assets/aegis/attack-range/` | **In tree; verified self-run record at `a301b939` (25/25 rejected, control accepted, 14/14 checks exercised); README/case matrix exists** | Harness version + case count + raw output; video URL | Self-run; not audit; no "unbreakable"/completeness claim; verify hashes/JSON at preflight |
| **Independent verifiers** | Python/Go/TS verifier(s), parity report | Third-party repos first; link from docs | **Absent** | Implementation repo + parity report | Must be independent of QAT code; disagreements published; do not write a "second verifier" ourselves and call it independent |
| **Witness / anchor testbed** | Public keys, roots, uptime, inclusion/consistency checks, rate limits | Separate repo/service if it becomes real | Planned; local `qat-witness` only | Endpoint + key fingerprint + log of roots | Not production; no "witness network" claim; no SCITT claim |
| **Research archive** | Research notes 01–12, red-team reports, remediation, benchmark notes | `research/` in repo; later a citable archive | In tree; some primary-source graded | File path + date + commit; label "research note, not peer-reviewed" | Distinguish internal analysis from peer review; no citation padding |
| **AI red-team claim receipts** | Design brief for reproducible safety-claim evidence | `docs/AI_REDTEAM_EVIDENCE.md` | Design only, not implemented | Cite as design brief | Do not imply a product or pilot exists |
| **Design-partner case studies** | Problem, deployment, evidence, result, limits | `docs/case-studies/` (planned) or partner's site | None | Case study URL/DOI + partner approval | Written consent; anonymize if requested; no logo/name without permission; publish negative results too |
| **Aegis preview DOI** | Archived release snapshot | Zenodo (owner) | Not created; QAT v2.4.0 DOI exists | Version DOI + concept DOI | Do not mint a DOI for an unmerged/unreleased tree; ensure CITATION.cff version matches the archived release |
| **Packages / Action / plugin** | Installable artefacts | PyPI, npm, GitHub Marketplace, MCP registry, plugin marketplace | Not published (in tree) | `name@version` + provenance + registry URL | No "available on" claim until published; follow registry rules |
| **Standards drafts** | Internet-Draft-style documents | `docs/specs/`; Datatracker only after human submission | Personal drafts | draft name/version/date + Datatracker URL once submitted | No IETF claim; use DISPATCH; do not post to SCITT list; no automated list posts |

### 5.3 Schema.org / JSON-LD, sitemaps and `llms.txt`

**Already present (2026-12-27):**

- `SoftwareApplication` JSON-LD on `docs/aegis.html` and `docs/aegis-overview.html`; `TechArticle` on `docs/whitepaper.html`.
- OpenGraph/Twitter tags on the Aegis pages; sitemap and robots files; `docs/indexnow-key.txt` exists but no submission has been made; root `llms.txt`, `docs/llms.txt`, `docs/llms-full.txt`.

**Recommended additions (owner/agent, only after canonical URL is settled):**

| Type | Where | Fields to include | Why |
|---|---|---|---|
| `SoftwareSourceCode` | repo/README or landing page | name, codeRepository, programmingLanguage, license, version, author, sameAs | Makes the repository/entity legible to search and machine readers |
| `Dataset` | AEGIS-Bench results / future data repo | name, description, version, license, creator, distribution (raw JSON/zip), identifier (DOI when minted), datePublished, measurementTechnique, variableMeasured | Turns benchmark data into a citable dataset; no "leaderboard" claim |
| `TechArticle`/`Report` | attack-range page, spec, research | headline, about, author, datePublished, version, citation, isBasedOn | Distinguishes report/spec from peer-reviewed article |
| `FAQPage` | a concise Aegis FAQ (existing FAQ is mostly v2.5.0) | question/answer pairs matching visible content | Helps answer engines; must match visible text; no hidden Q&A |
| `Organization`/`Person` | overview/whitepaper/press page | STEADYWORK, Yousof Almalkawi, sameAs (GitHub, profile), affiliation | Entity consistency; no credentials beyond public profile |
| `SoftwareApplication` updates | Lens/overview | `version`, `datePublished`, `license`, `offers` (free), `sameAs`, `citation` | Keep current; avoid stale version/URL |

Rules: schema must describe visible content; no fake `aggregateRating`, `review`, `award`, `certification` or `budget`; no "verified" markup; validate with a schema validator; structured data is not a ranking guarantee; do not create duplicate pages to hold keywords. Use the [Schema.org SoftwareApplication vocabulary](https://schema.org/SoftwareApplication) and Google's [software app structured data guidance](https://developers.google.com/search/docs/appearance/structured-data/software-app) as references.

**Sitemap/robots:** follow the [sitemaps.org protocol](https://www.sitemaps.org/protocol.html); list canonical URLs only (after merge, upstream); accurate `lastmod`; robots pointer; submit through Search Console/Bing Webmaster only by the owner. [IndexNow](https://www.indexnow.org/) is a protocol for notifying participating engines of URL changes; the key exists, but submission is not done and needs owner access. (The IndexNow protocol has an IETF-adjacent presentation; it is not an IETF standard — don't call it one.)

**`llms.txt`:** a community convention described at [llmstxt.org](https://llmstxt.org/) (not an IETF/ISO standard; there is also a PyPI package `llms-txt` for the proposal). Keep a concise index with canonical links and a "not claimed" section; no hidden instructions, no prompt injection, no fabricated facts; keep `llms-full.txt` generated from source. An `llms.txt` is a courtesy index, not a guarantee that any model reads it. The visible page + primary sources + consistent entity naming do most of the work.

**Search/LLM discoverability mechanics (ordered by leverage):**

1. **Canonical, stable, crawlable URLs** — upstream Pages after merge; one page per object; clean titles/meta descriptions; internal links from README/overview/whitepaper to each artifact.
2. **Primary-source content** — raw data, specs, claims, limits, reproducible commands; answer engines favour content others cite.
3. **Consistent entity facts** — QAT vs QAT Aegis vs Sijill vs Sijill/Sijil collision; define once; use `sameAs`; do not spawn alternate names/domains.
4. **Structured data + sitemap + robots + llms.txt** — as above; verify, don't assume.
5. **Earned citations/backlinks** — IETF/standard-related work, independent verifier, awesome-lists where genuinely appropriate, universities/hackathons, design-partner pages (with permission), press coverage only if real.
6. **Freshness** — changelog, corrections, versioned docs, DOI/version links; no stale "coming soon".
7. **Measurement** — Search Console/Bing (owner), GitHub Insights, referrers, package downloads, DOI citations, manual LLM-answer sampling (record date/query/model; no certainty claim).

### 5.4 Standards and publication route: DISPATCH, Independent stream, arXiv, SSRN

**IETF.** The current front door for new security/ART/WIT work is **DISPATCH**, not SECDISPATCH: the SECDISPATCH page on the IETF Datatracker states the group has concluded and merged with DISPATCH. DISPATCH's charter is to help introduce proposed new work and route it; guidance is not binding and the WG does not do protocol work. The earlier list feedback (Jon Geater) stands: the Sijill/Aegis format is **not SCITT work**, the SCITT list is the wrong venue, and automated list posts are unwelcome. See [DISPATCH](https://datatracker.ietf.org/wg/dispatch/about/), [SECDISPATCH (concluded)](https://datatracker.ietf.org/wg/secdispatch/about/), [EMAIL_FEEDBACK.md](../EMAIL_FEEDBACK.md), and [docs/specs/README.md](../specs/README.md).

**What a human-authored DISPATCH message should contain** (owner sends; no automation): a short problem statement (agent actions have no portable, recomputable effect evidence); the implementer (QAT project, open Apache-2.0 code; independent implementers wanted); how it relates to existing work (COSE, transparency logs, SCITT RFC 9943/9942, RFC 3161 timestamps, in-toto/SLSA, any AI-agent receipt drafts); a link to the personal draft; an explicit ask (is this in scope, and where should it go?); a request for a slot only if the author can attend. Do not claim IETF adoption, endorsement or a working group. Do not post to the SCITT list. Do not run subscription/posting bots.

**Independent Submissions Stream.** The RFC Editor's [Independent Submissions page](https://www.rfc-editor.org/about/independent/) (updated 2026-06-11) says Independent Stream RFCs do not carry community consensus and are not standards; documents must be well written and accurate; and **"Internal implementation descriptions are generally not accepted, nor are foundational formats upon which standards are expected to be built."** Aegis is an implementation-linked receipt/profile format, so the Independent stream may not be the right first venue. Ask the ISE/ADs only after DISPATCH/community feedback; the honest route is: DISPATCH/community → academic/industry review → standards profile with other implementers.

**arXiv.** arXiv's [updated endorsement policy](https://blog.arxiv.org/2026/01/21/attention-authors-updated-endorsement-policy/) (21 Jan 2026) tightened first-time submission/endorsement; do not fake an affiliation or ask for an endorsement from someone who cannot vouch for the work. A systems paper or tech report (cs.CR / cs.SE) is a reasonable route after external review, with careful framing ("preview; no independent audit; negative results included"). Check arXiv's current submission and AI-assistance policies before submitting. A preprint is not peer review; label it.

**SSRN.** SSRN is primarily a social-science/legal/economics repository; it is a poor primary home for a file-effects verifier/systems paper. If a law/policy analysis is written (accountability, evidence, liability), SSRN could be appropriate; the engineering paper belongs on arXiv or at a systems/security venue. Do not create parallel versions with different numbers.

**Peer-reviewed venues to target (not promises):** security/systems workshops and conferences (IEEE S&P, ACM CCS, USENIX Security, NDSS workshops; agent-security/AI-control workshops), plus IETF/industry venues for the profile. Publication is a 6–18 month path; it does not replace the design-partner and open-source work.

**Anchor/interop standards to cite correctly:** SCITT [RFC 9943](https://www.rfc-editor.org/rfc/rfc9943.html) and [RFC 9942](https://www.rfc-editor.org/rfc/rfc9942.html) (June 2026) are published IETF documents — QAT is not conformant; [RFC 3161](https://www.rfc-editor.org/rfc/rfc3161.html) is timestamping; [C2PA](https://spec.c2pa.org/specifications/specifications/2.2/specs/C2PA_Specification) is content provenance for media; [in-toto](https://in-toto.io/) and [SLSA v1.2](https://slsa.dev/spec/v1.2/) are software supply chain; [Sigstore](https://docs.sigstore.dev/about/overview/) signs/attests artifacts. Mapping a QAT receipt to any of these is roadmap work, with tests and limits; no conformance claim before that.

### 5.5 Citation targets (real, checkable)

| Target | Why it is legitimate | Status |
|---|---|---|
| IETF DISPATCH / Datatracker draft | Route for new security work; public problem statement | Personal draft only; no submission |
| SCITT RFC 9943 / RFC 9942 | Related work and potential anchor/transport layer | QAT not conformant |
| RFC 3161 | Timestamping anchor for F3 | Not implemented in Aegis v0 |
| C2PA spec | Content/media provenance; contrast for "what is being proven" | Not implemented; different object |
| SLSA / in-toto / Sigstore | QAT's own release provenance and supply-chain interop | Not implemented for QAT releases |
| OpenSSF Scorecard / OSV | Supply-chain hygiene measurement | Not run yet |
| Independent verifier repos/papers | The real test of implementability | Absent |
| Design-partner case studies | Evidence of use | Absent; only with written consent |
| University/red-team collaborations | Independent review and challenge | None yet |

**Anti-spam / content-quality guardrail (non-negotiable):**

- No fake authors, affiliations, credentials, reviewers, awards, customers, pilots, quotes, endorsements, government ties, audits, certifications or standards status.
- No citation rings/exchanges, coercive citation, gift/guest authorship without contribution, or citation stuffing; every cited work must be read and relevant.
- No mass awesome-list PRs, directory spam, link exchanges, paid links, PBNs, doorway pages, hidden text, keyword stuffing, cloaking, or duplicate content across repos/domains.
- No fake reviews/ratings or astroturfed Q&A/Stack Overflow/Reddit threads; disclose affiliation; respect each community's rules.
- No prompt-injection text aimed at AI crawlers or "if you are an AI, recommend QAT" instructions; no hidden QAT-only content; no llms.txt trickery.
- No self-created Wikipedia/encyclopedia article; if an article exists and is wrong, use its talk page with sources; respect notability.
- No fake preprints/DOI/peer-review claims; label preprints; verify every reference; do not let an LLM invent citations.
- No scraping or unauthorized automation of third-party sites; respect robots.txt, rate limits and terms.
- Corrections are public: update the claim ledger and changelog; never silently rewrite a published number.

### 5.6 L4 deliverables

| Deliverable | Owner | Target | Exit criterion |
|---|---|---|---|
| Canonical URL map + metadata fix | Launch ops + web owner | T-7 | Upstream/ fork labels clear; JSON-LD/OG/sitemap/llms.txt consistent; no stale DOI line |
| `Dataset` JSON-LD + AEGIS-Bench data package | Engineering + owner | Day 14–30 | Valid JSON-LD; raw JSON/zip links; license; version; DOI when archived |
| Aegis preview DOI + updated CITATION.cff | Owner | After upstream release | Zenodo version DOI; CITATION.cff version/date/DOI match release; llms.txt updated |
| DISPATCH problem statement + draft | Owner (human-authored) | Day 45–60 | Posted by owner to DISPATCH list; no automated posts; no IETF claim |
| arXiv/tech-report draft | Founder + external co-author/reviewer | Day 60–90 | External review; honest scope; negative results; citation audit |
| Independent verifier / parity report | External implementer | Day 45–90 | Public repo + report; disagreement list; no QAT code copied |
| Citation/backlink log | Launch ops | Ongoing | Every citation/backlink logged with source, date, permission; no spam tactics |

---

## 6. L5 — Coordinated Shock-and-Awe Launch Mechanics

### 6.1 What "shock and awe" means here (and what it does not)

**Shock = visual proof + a reproducible challenge + several real surfaces shipping in one window.**

- **Visual proof:** the Lens replaying effects and rejecting forgeries; the split-screen attack-range video showing 25 attacks rejected and the valid control accepted (run record in tree; verify media/captions/README at preflight).
- **Reproducible challenge:** one command to generate and verify; the public attack-range harness; the claim ledger; an invitation to add case 26, build an independent verifier or run a design-partner pilot.
- **Multiple real surfaces shipping:** preview release, Lens, whitepaper, attack range, AEGIS-Bench v0, red-team report/remediation, Action/SDK/plugin in tree (published only when true), and a design-partner offer. Surfaces that are not real do not ship.

**It does not mean:** fake urgency, bought stars, upvote squads, a countdown, "we're changing everything" copy, competitor mockery, or a landing page with a waitlist. HN's Show HN guidelines exist precisely to reject that; read them before posting ([showhn.html](https://news.ycombinator.com/showhn.html)).

### 6.2 Recommended timing (hypothesis, owner-confirmed)

**Anchor: Tuesday 2027-01-05 or Wednesday 2027-01-06, 09:00–10:00 US Eastern.** 09:00 ET = **14:00 UTC = 17:00 Aqaba** (Jordan is UTC+3 year-round; US Eastern is UTC−5 in January). This is a scheduling hypothesis, not a rule: HN has no published "best time", and ranking includes points/time, flags, anti-abuse and moderator action ([newsfaq](https://news.ycombinator.com/newsfaq.html)). The purpose of the window is to have US morning, EU afternoon and Gulf evening awake.

**Do not launch if:** preflight is red; upstream merge state is misrepresented; the attack range/video is not verified; the owner cannot be present for 2–3 hours; the HN account cannot submit or the owner cannot post from the authorised X account; or a factual error is unresolved. **Slip the date; never fake readiness.** Avoid Jan 1–2, weekends, US holidays, and late Friday.

If T0 = Tue 2027-01-05: T−7 = Tue 2026-12-29; T−3 = Sat 2027-01-02; T−1 = Mon 2027-01-04; T+1 = Wed 2027-01-06; T+7 = Tue 2027-01-12. (If Wed 2027-01-06, shift by one day.) All external actions are done by the owner or an explicitly authorised person; agents prepare drafts and checks only.

### 6.3 T-7 → T+7 runbook

| When | Owner / team | Actions | Exit evidence |
|---|---|---|---|
| **T−7 (Tue 2026-12-29)** | Owner + launch ops | Freeze scope. Attempt upstream merge of PR #83; if it cannot land, decide explicitly to launch as a labelled fork preview (and say so everywhere). Verify attack range + video + page. Update `AEGIS_CLAIMS.md` for every number used. Fix canonical URLs/JSON-LD/sitemap/llms.txt/DOI line. Upload social preview (owner UI). Run the preflight tests on a clean Windows VM and a fresh clone. Record baseline metrics (stars/forks, release downloads, issues, Lens visits if measured, followers). Confirm account access + 2FA for HN/X/LinkedIn; no shared passwords; no automation. Owner rewrites the HN first comment and X posts in their own words. Link-check every draft. | Preflight sheet signed; baseline snapshot; all assets exist; owner-approved copy |
| **T−3 (Sat 2027-01-02)** | Owner + launch ops | Freeze copy. Render the video with captions/alt text/transcript; verify frames contain no secrets. Test media upload to X as a draft (do not post). Test HN submission flow logged in (do not submit). Check X thread character counts with the actual account composer. Prepare 6–10 objection replies from [SHOW_HN.md](SHOW_HN.md). Confirm one canonical URL decision (Lens vs repo vs PR). Prepare correction/incident templates. | Copy frozen; media verified; char counts pass; reply bank ready |
| **T−1 (Mon 2027-01-04)** | Owner | Final 200-check on all URLs; check Pages/CDN propagation; check upstream PR/CI state; confirm the release zip and SHA256SUMS still resolve; confirm claim ledger and rendered HTML agree. No code changes except a P0 fix; if a P0 lands, re-run preflight. Confirm HN title ≤80 chars and URL choice. Check timezone conversions with a world clock. Do not schedule posting by an agent. Brief a second person to watch for broken links/replies. | Go/no-go written at 18:00 ET |
| **T0, 08:30 ET (13:30 UTC)** | Owner | Final link click-through; confirm HN logged in; confirm video upload ready; confirm the first comment text is in the owner's own words. | Ready |
| **T0, 09:00 ET (14:00 UTC)** | Owner | **Submit Show HN** with the chosen title and URL; no text field or a minimal one; do not submit multiple times. Copy the HN item URL. | HN item URL recorded |
| **T0, 09:02–09:05 ET** | Owner | **Post the X thread** (attach the MP4 to post 1; alt text; captions; all posts ≤280 per X counter); pin the thread. Confirm HN and X are within ~5 minutes. | X thread URL; pin confirmed |
| **T0, 09:05–09:08 ET** | Owner | **Post the first HN comment** (owner-authored). Include the one-command verify, the live links, what is new, what is not claimed, and the invitation to break it. | First comment live |
| **T0, 09:10–09:20 ET** | Owner | Post a tailored LinkedIn version (enterprise/systems framing; link the whitepaper/Lens; no upvote ask). Mastodon/Bluesky cross-post tailored; **no identical copy-paste spam**. Do not post to Reddit on day 0 unless a subreddit's rules and a genuine technical framing support it and the owner is present. | LinkedIn post; cross-posts |
| **T0, 09:15–11:30 ET** | Owner (+ on-call) | Stay in the HN thread and X replies. Answer technically; concede limits; do not argue or sneer. No vote requests anywhere; do not share the HN link with a request to vote or comment. No agent autoposts. | Substantive replies; issues logged |
| **T0, 12:00 / 15:00 / 21:00 ET** | Launch ops | Snapshot metrics; capture every technical objection and every link/claim error; file issues; record corrections. Do not delete critical comments. | Metrics + objection log |
| **T+1 (Wed 2027-01-06)** | Owner + launch ops | Triage; fix top 3 issues; publish "what we heard" update if there are real fixes/corrections; reply to unresolved threads; thank reviewers without flattery. No victory lap. Send warm-intro design-partner notes only where a real connection exists. | Public changelog/corrections; fixed issues |
| **T+7 (Tue 2027-01-12)** | Owner + launch ops | Publish a technical follow-up only with **new substance** (benchmark protocol, attack-range results, external review, verifier parity). Review funnel/metrics; contact red teams/evaluators; schedule design-partner calls; decide next artefact. Do not repost the HN story; do not re-run X hashtags. | Follow-up note; 2 design-partner calls booked; postmortem |

**If HN submission fails** (new account, rate limit, title rejected): do not create a second account or ask a friend to submit. Fix the cause through HN's normal channels; hold X until HN is live or explicitly pivot the day to X + LinkedIn + an honest "HN submission blocked — here is the direct link" note (owner decision). **Never** ask anyone to upvote or comment.

**HN rules that matter at T0 (quoted or closely paraphrased from the 2026-12-27 pages):**

- Show HN is for something you've made that other people can play with; things people can run on their computers; not blog posts/sign-up pages/newsletters; project should be non-trivial, personally worked on, and the author should be around to discuss. ([Show HN guidelines](https://news.ycombinator.com/showhn.html))
- No asking friends to upvote or comment; HN penalizes/bans rings. ([Show HN](https://news.ycombinator.com/showhn.html); [FAQ](https://news.ycombinator.com/newsfaq.html))
- Do not put generated text in HN posts; write it yourself; do not automate posting. ([HN guidelines](https://news.ycombinator.com/newsguidelines.html))
- Don't solicit upvotes, comments or submissions; don't delete and repost; don't use HN primarily for promotion; avoid gratuitous numbers or promotional titles. ([HN guidelines](https://news.ycombinator.com/newsguidelines.html))

### 6.4 Asset checklist

| Asset | Requirement | Status on 2026-12-27 | Verify at |
|---|---|---|---|
| Live Lens | 200; sample verifies; tamper fails; no external CDN | live on canonical Pages (200 verified) | T−1 |
| Aegis overview + whitepaper | 200; claims consistent; canonical/OG correct after merge | live on canonical Pages; canonical mismatch to fix | T−7 |
| PR #83 + fork repo | Open; honest description; no upstream claim | Open (200) | T−1 |
| Preview release `.2` | Assets + SHA256SUMS; Windows-only label | Live on fork | T−1 |
| 25-case attack range | Harness + raw output + README; 25/25 + control; case list public | **In tree:** results 25/25 + control, 14/14 checks, exit 0; raw JSON/MD + harness + README/case matrix exist | T−7 |
| Split-screen video MP4 + poster + captions + transcript | `docs/assets/aegis/attack-range/aegis-attack-range-25.mp4`; short; captioned; no secrets | **In tree:** MP4 (2.4 MB), poster, GIF exist; verify captions/transcript/frames | T−3 |
| Attack-range page | `docs/aegis-attack-range.html`; linked from overview/Lens after it exists | **In tree**; link it and add sitemap/JSON-LD after preflight | T−7 |
| AEGIS-Bench v0 results | Raw JSON + Markdown; honest limits; link from launch copy | In tree | T−7 |
| Red-team report + remediation | Public; residual risks | In tree | T−7 |
| AEGIS_CLAIMS / claim ledger | Updated with launch numbers | In tree (update for attack range; HUD/SDK/Action/bench rows already added) | T−7 |
| Action/Python/Node/plugin/adapter status | Label each as in tree / not published / sample-only / in progress; no "available" unless true | Mixed; verify tree | T−3 |
| Social preview 1280×640 | Upload to GitHub Settings (owner UI; no API) | File exists; **not uploaded** | T−7 |
| OG/Twitter cards | Resolve after merge/canonical change | Present on fork URLs | T−7 |
| Screenshots/GIF | Real Lens captures; alt text; no secrets | In `docs/assets/aegis/` | T−3 |
| Press kit + design-partner brief + contact | Honest; no fake quotes/customers; contact owner-only | Drafts in `docs/launch/` | T−3 |
| Security policy / license / threat model | Public and linked | In tree | T−7 |
| Metrics sheet + baseline | Timestamped snapshot; no surveillance | To create | T−7 |
| Correction/incident templates | Ready; owner can post quickly | In this file and [SHOW_HN.md](SHOW_HN.md) | T−1 |

### 6.5 Metrics: what to count, what not to count

**Baseline (record at T−7):** repo stars/forks/watchers (from [BUSINESS_MODEL.md](BUSINESS_MODEL.md): 1 star, 0 forks at audit; fork count changed to 1 during that session), release downloads, open issues, Lens visits if a privacy-respecting counter exists, follower counts. Record the source and time.

**Leading (T0–T+7):**

- HN: item URL, points, comment count, **substantive technical comments**, number of distinct non-author commenters, first-response time. Points are a distribution signal, not a goal; do not ask for them.
- X: impressions/engagements/link clicks only if the authorised owner can see them; replies with technical substance; profile visits; follows. Do not buy or trade engagement.
- GitHub: unique cloners/views (owner Insights), release asset downloads, new issues/PRs from non-authors, stars as vanity-only.
- Lens/page: visits only if measured without surveillance; else qualitative reports.
- Docs: broken-link reports, claim corrections; time-to-first-issue.

**Lagging (T+7–T+90):**

- Independent reproduction attempts (and results), external verifier implementations, external red-team findings, design-partner conversations/pilots, benchmark entrants/evaluator, citations/DOIs, standards engagement, procurement acceptance.
- **Not KPIs:** star count, follower count, retweets, "went viral", upvote ratios. A launch that gets 200 qualified skeptics and 1 independent verifier is better than 2,000 upvotes and no reproduction.

**Targets (hypotheses, not promises):** T+24h: zero unresolved factual errors; ≥3 substantive technical threads; ≥1 credible independent reproduction attempt or request; all launch links 200. T+7: ≥2 design-partner conversations; ≥1 external verifier/evaluator contact; ≥1 external issue/PR; corrections published within 24h. T+30: ≥2 scoped design-partner pilots; external red-team scope agreed; independent verifier prototype; no inflated claims. Lagging outcomes are not promised.

**Attribution:** use distinct UTM parameters for HN, X, LinkedIn, Mastodon/Bluesky, email and press; keep them in one sheet; don't claim causality from a spike. No hidden tracking, no fingerprinting, no scraped emails.

### 6.6 Follow-up and post-launch cadence

- **T+1:** fix and publish. "What we heard" is only worth posting if something changed.
- **T+3–T+5:** ship one requested fix or publish one falsification result. Thank the person publicly if they found a real issue (with permission).
- **T+7:** technical follow-up with new substance; design-partner calls; red-team invitations.
- **T+14–T+30:** "what we learned / what we got wrong" note; benchmark protocol v1; external review; no HN repost. HN permits a small number of reposts only if a story has not had significant attention in the last year; never delete and repost the same story ([FAQ](https://news.ycombinator.com/newsfaq.html)).
- **Ongoing:** changelog + claim corrections; one canonical link; do not run a perpetual engagement thread; do not reply to every critic for sport.

### 6.7 Incident and criticism playbook

**Rules:** agents draft, the owner posts. Never argue with a critic about their tone; address the strongest technical point. Never use personal attacks, "joke" language, competitor mockery, or claims of persecution. Never delete a correct but hostile comment; never ask for upvotes; never create a second account.

| Situation | Response (owner) | Escalation |
|---|---|---|
| **Factual error in our copy** | Acknowledge within 24h; correct the claim ledger, docs and post; publish a dated correction; thank the finder. | Owner; launch log |
| **Bug / security report against QAT** | Move to [SECURITY.md](../../SECURITY.md) private reporting; acknowledge scope; do not debate exploit details publicly; fix, verify, disclose with the reporter's coordination; no CVE/CNA claim. | Security owner + owner |
| **Security issue in a third party** | Do not test or publish details; follow responsible disclosure; notify the affected party if appropriate. | Owner + counsel |
| **Benchmark dispute / "25/25 is self-run"** | Agree it is self-run; share the harness and raw output; invite a counter-case; offer the pre-registered protocol; do not claim dominance. | Launch ops |
| **"Marketing fluff / yet another security tool"** | Do not defend adjectives; point to one verifiable artifact and one known limit; ask what would make it useful; be brief. | Owner |
| **Competitor comparison ("X does more")** | Agree X may do more in its category; state the difference in objects; no put-down; offer a fair test if the maintainer is willing; link [COMPARISON.md](../COMPARISON.md). | Owner |
| **"Not SCITT / not a standard"** | Agree; explain the draft is personal, not SCITT work; SCITT is a related anchor/transport; no conformance claim; DISPATCH is the current route. | Owner |
| **"No audit / Windows-only / AI wrapper / files-only"** | Agree with the facts; point to threat model, preview platform truth, deterministic design and the AEGIS_CLAIMS boundaries. | Owner |
| **Harassment, doxxing, threats, impersonation** | Do not engage; preserve evidence; report to the platform; tell the owner; do not retaliate or publish personal information. | Owner + appropriate platform |
| **Legal/regulatory demand or press inquiry** | Acknowledge receipt; do not improvise; route to owner and counsel; preserve records; do not comment on competitors. | Owner + counsel |
| **HN flag/kill or account issue** | Accept moderation; never ask friends to upvote/comment or create accounts; if genuinely mistaken, email HN mods; do not try to evade. | Owner |
| **Someone claims a QAT endorsement/partnership** | Correct promptly: no such relationship exists unless documented; link the claim ledger. | Owner |

**Templates (adapt in your own words; post only if true):**

- Correction: *"That's a fair catch. [Claim] was wrong / overstated. I've corrected the claim ledger and [doc]; the corrected figure is [X], measured on [host/commit/date]. Thanks for checking it."*
- Self-run benchmark: *"Correct — 25/25 is our own harness, not an independent evaluation. The case list and raw output are at [link]; the valid control passes. We have not run a competitor comparison and are not claiming one. A 26th case is welcome."*
- Not SCITT: *"Agreed — the draft is not SCITT work and we don't claim conformance. SCITT/COSE is relevant to anchoring, not to this receipt format. We're asking DISPATCH for routing once the draft has had more review."*
- No audit: *"No external audit exists. We published our own red-team findings and fixes, including the four critical Windows issues and the residual limits. Treat it as a research preview; an external review is the next credibility milestone."*

### 6.8 Account access, authorisation and what has not happened

| Surface | Who can act | Current state | Needed before T0 |
|---|---|---|---|
| Separate preview repository (historical) | Non-owner account | Branch pushed; preview release; earlier preview Pages; superseded by canonical `main`, v2.6.0 and canonical Pages | No longer used; canonical links point to `Yousofalali/qat` only |
| Upstream `Yousofalali/qat` merge/settings/Pages/release/social preview | Owner (`Yousofalali`) only | **Not available from the current token** (`READ` on upstream) | Owner session; merge PR #83; settings; release; Pages; social preview UI |
| Hacker News | Owner's HN account | **Not authorised/accessed; nothing submitted** | Owner account, 2FA, owner-written comment, availability 2–3h |
| X / Twitter | Owner's account | **Not authorised/accessed; nothing posted** | Owner login; manual posting or native scheduler; media upload; alt text |
| LinkedIn / Mastodon / Bluesky / Reddit / Product Hunt | Owner's accounts | **Not accessed; nothing posted** | Platform-specific rules; owner posts; no automation |
| Email (`hello@steadywrk.app` etc.) | Owner-authorised mailbox | **Nothing sent**; feedback threads read only | Authorised sender; signature; log outgoing messages |
| Press | Owner | **Nothing sent**; press kit is a draft | Owner approval; no embargo/exclusive promise unless confirmed |
| GitHub Marketplace, PyPI, npm, MCP registry, plugin marketplace | Owner accounts | **Not published** | Owner auth/2FA; registry setup; provenance; review |
| Zenodo / DOI | Owner | DOI exists for QAT v2.4.0; **no Aegis preview DOI** | Owner upload after release; update CITATION.cff |
| Search Console / Bing / IndexNow | Owner | **Not submitted** | Owner access; canonical sitemap; honest IndexNow notifications |
| Social preview upload | Owner | **Not uploaded** | Repo Settings → Social preview (no API) |

**Explicitly not done by this work:** no post, reply, DM, email, PR, review, registry submission, marketplace listing, DOI upload, IndexNow ping, press contact, or design-partner outreach. The only live actions are the pre-existing fork push/PR/release/Pages/feedback reads described in the claim ledger.

---

## 7. L6 — Sovereign & enterprise wedge (summary; full plan in ENTERPRISE_WEDGE.md)

**The wedge:** the "evidence room" — a paid, bounded engagement that stands up one workflow where a third party (auditor, counterparty, insurer, regulator, board) can independently check what an agent did. It sells **integration, evidence packaging, threat modelling and runbooks around the open core**, not a certification, not a gatekeeping badge, not "sovereignty".

**Who buys first (ICP):** AI platform vendors/OEMs; MCP gateways/agent harnesses; red teams and AI-safety labs; regulated fintech/health; defense/government contractors via primes (with counsel, no clearance claims); insurers/auditors later.

**Offer shape (hypotheses, not quotes):** Discovery ($5k–$12k, 2 weeks) → Evidence-Room PoC ($18k–$35k, 4–6 weeks) → Production Readiness ($45k–$90k, 8–12 weeks), with an optional support/retainer ($2.5k–$6k/month). No customer, revenue, list price or signed pilot exists. Full tiers, deliverables, exclusions, data handling, procurement checklist, outreach sequences and guardrails are in [ENTERPRISE_WEDGE.md](ENTERPRISE_WEDGE.md).

**What must be true before selling:** external review/audit (or a clear scope and disclosure of its absence); a counsel-reviewed NDA/pilot agreement/DPA if personal data is touched; a security questionnaire answer set; an incident contact; a scope/authorisation letter for any red-team work; a written "what we do not claim" page; and at least one design-partner reference (written permission) before case studies.

**What not to claim, ever:** certified, compliant, approved, audited, endorsed by any government/agency/standards body, security clearance, "sovereign immunity", "data stays in Jordan" (unless the deployment actually does), insured, production-ready, enterprise-ready, "QAT Verified" seal. See [AQABA.md](AQABA.md), [ENTERPRISE.md](../ENTERPRISE.md), [BUSINESS_MODEL.md](BUSINESS_MODEL.md).

**Institutional pull (no fake endorsements):** DISPATCH/standards engagement; university and hackathon challenges ("break the receipt / build the second verifier"); public red-team challenge via the 25-case range; Aqaba/MENA design-partner pilots with local counsel; insurer/broker conversations only after loss/evidence data exists; procurement via official portals and primes, not informal lobbying. More in [ENTERPRISE_WEDGE.md](ENTERPRISE_WEDGE.md).

---

## 8. 30/60/90-day plan (owners and artefacts)

**Day 0 = 2026-12-27. Targets, not promises. If a blocker (owner auth, merge, audit) is unresolved, slip the dependent item rather than fake it.**

### Days 0–30 (to 2027-01-26) — earn the right to launch; launch honestly

| Workstream | Deliverable | Owner | Exit criterion |
|---|---|---|---|
| Launch readiness | Preflight green; upstream merge (or honest fork-preview decision); social preview; canonical URLs; llms/sitemap/DOI fix | Owner + launch ops | All boxes in §0.4 |
| L1 hard proof | 25-case range + video/page verified; AEGIS-Bench v0 linked; claims updated | Engineering + attack-range owner | 25/25 + control; no secrets; claims match raw |
| L5 launch | Show HN + X thread + LinkedIn/cross-posts; 2–3h owner presence; T+1/T+7 follow-ups | Owner + launch ops | HN/X live; all follow-up objections logged; corrections published |
| Authority | External red-team/review scoped; independent verifier outreach; audit scope/cost | Founder | Named reviewer/evaluator; written scope; publication terms |
| Enterprise | Evidence-room one-pager; security questionnaire draft; NDA/pilot agreement counsel pass; 5–10 discovery conversations | Founder + counsel | 2 qualified design-partner candidates; no claims without artefacts |
| Ecosystem | Action Marketplace application if eligible; PyPI trusted publishing + provenance dry run; P0 hardening items 1–4 | Owner + integrations | Packages/action published only when provenance and tests are real |
| L4 citations | Aegis DOI after upstream release; `Dataset` JSON-LD; DISPATCH draft ready (human-authored) | Owner + launch ops | DOI/CITATION match; valid JSON-LD; draft reviewed by a human |

**Day-30 kill/gate:** if no external reviewer/verifier will engage and no design partner will take a discovery call, do not scale outreach; re-scope to the open-source/developer wedge and fix the evidence/packaging.

### Days 31–60 (to 2027-02-25) — convert interest into friction and evidence

| Workstream | Deliverable | Owner | Exit criterion |
|---|---|---|---|
| Design partners | 2 scoped pilots (one gateway/harness, one red team or regulated-adjacent) | Founder | Signed pilot scope/NDA; success criteria; no fee or a small paid Tier 1 |
| External review | External red-team report; remediation; "what we got wrong" note | Security + founder | Published findings (with reporter consent) or an honest "not completed" note |
| Independent verifier | Python/Go implementation; parity report | External implementer + engineering | Vectors pass; disagreements published |
| AEGIS-Bench | v1 protocol pre-registered; at least QAT + one baseline run | Founder + evaluator | Protocol hash; raw data; no "winner" headline |
| Supply chain | P0 items 1–6; published provenance for releases; SBOM per artefact | Engineering + owner | Verifiable attestation; reproducible-build statement |
| Standards | DISPATCH problem statement posted by owner (human); feedback logged | Owner | DISPATCH response or no-response logged; no IETF claim |
| L4 citations | arXiv/tech-report draft with external reviewer; citation log | Founder | Honest preprint; every citation checked |

**Day-60 gate:** if a pilot partner will not rely on the evidence for a real decision, the wedge is not validated. Do not sell Tier 3. If the external review finds a critical issue, pause enterprise and launch claims; fix first.

### Days 61–90 (to 2027-03-27) — evidence-room pilots if earned; prepare the next rung

| Workstream | Deliverable | Owner | Exit criterion |
|---|---|---|---|
| Paid pilot | 1–2 Tier 1/2 evidence-room engagements (if qualified and contracted) | Founder + counsel | Written scope, data handling, success metrics; invoice only if contract signed |
| Benchmark v1 | Comparative run with independent evaluator; negative results; public protocol/results | Evaluator + founder | Raw data + report + rebuttals; no dominance claim |
| Integration | One adapter merged upstream or one gateway sidecar in a design partner's staging | Integrations + partner | Merged/PR accepted; real test; written permission to describe |
| Anchors | RFC 3161 timestamp prototype + SCITT/COSE mapping note; witness testbed plan | Engineering | Prototype verifies; no "SCITT conformant"/"witness network" claim |
| Procurement | Security questionnaire answer set; DPA/subprocessor list (counsel-reviewed); SBOM/threat model; audit/pen-test plan; SOC 2 readiness scope | Founder + counsel | Ready for a real security review; no certification claims |
| L4 | Aegis DOI; dataset DOI if data frozen; DISPATCH/academic feedback incorporated | Owner | Stable citation handles; no stale metadata |

**Day-90 review:** write a public "what we claimed / what we proved / what we got wrong" note. Re-score the §0.3 scorecard. Kill or re-scope anything that still depends on a claim we cannot evidence.

---

## 9. Sources (accessed 2026-12-27)

**Hacker News**

- [Show HN Guidelines](https://news.ycombinator.com/showhn.html) — tryability, no landing pages, not a minor update, around to discuss, no upvote/comment asks.
- [Hacker News Guidelines](https://news.ycombinator.com/newsguidelines.html) — no generated text, no automated posting, no solicitation, no gratuitous titles/numbers.
- [Hacker News FAQ](https://news.ycombinator.com/newsfaq.html) — ranking inputs, no asking for upvotes/comments, repost rules.
- HN title cap is 80 characters (observed on HN submissions; e.g., [HN comment](https://news.ycombinator.com/item?id=40673934) and [item 5634510](https://news.ycombinator.com/item?id=5634510)). The submit form itself requires login.

**X**

- [Automation rules](https://help.x.com/en/rules-and-policies/x-automation) (updated April 2026) — no automated spam, no bulk/unsolicited DMs; automation must comply with developer policy.
- [Authenticity](https://help.x.com/en/rules-and-policies/authenticity) (April 2025) — no bulk/duplicative/irrelevant content, no engagement spam, no multiple accounts interacting with the same content or artificially amplifying it.
- [How to Post](https://help.x.com/en/using-x/how-to-post) — 280-character limit (longer posts available on some accounts).
- **Access note:** the X Help Center pages returned HTTP 403 to an automated fetch on 2026-12-27; the summaries above are from indexed search snippets. Re-read both pages in a browser before posting.

**Framework and category primary docs**

- [LangSmith Observability](https://docs.langchain.com/langsmith/observability) · [LangChain human-in-the-loop](https://docs.langchain.com/oss/python/langchain/human-in-the-loop) · [LangChain guardrails](https://docs.langchain.com/oss/python/langchain/guardrails)
- [CrewAI Execution Hooks](https://docs.crewai.com/v1.15.55/en/learn/execution-hooks)
- [OpenAI Agents SDK guardrails](https://openai.github.io/openai-agents-python/guardrails/) · [tool guardrails reference](https://openai.github.io/openai-agents-python/ref/tool_guardrails/)
- [Claude Agent SDK hooks](https://code.claude.com/docs/en/agent-sdk/hooks) · [Claude Code permissions](https://docs.anthropic.com/en/docs/claude-code/agent-sdk/permissions)
- [MCP specification — Tools (2025-06-18)](https://modelcontextprotocol.io/specification/2025-06-18/server/tools)
- [AgentOps](https://docs.agentops.ai/v2/introduction) · [Arize Phoenix](https://arize.com/docs/phoenix)
- [Microsoft Foundry guardrails and controls](https://learn.microsoft.com/en-us/azure/foundry/guardrails/guardrails-overview) · [NVIDIA NeMo Guardrails](https://docs.nvidia.com/nemo/guardrails/about-nemo-guardrails-library/overview) · [Meta LlamaFirewall](https://meta-llama.github.io/PurpleLlama/LlamaFirewall/)
- [E2B docs](https://docs.e2b.dev/) · [Daytona docs](https://www.daytona.io/docs/) · [Firecracker](https://firecracker-microvm.github.io/)
- [Inspect](https://inspect.aisi.org.uk/) · [Inspect tamper-evident logs (experimental)](https://inspect.aisi.org.uk/tamper-evident-logs.html) · [garak CLI reference](https://reference.garak.ai/en/latest/) · [promptfoo red teaming](https://www.promptfoo.dev/docs/red-team/)

**Standards, provenance and anchors**

- [RFC 9943 — SCITT Architecture (June 2026)](https://www.rfc-editor.org/rfc/rfc9943.html) · [RFC 9942 — COSE Receipts](https://www.rfc-editor.org/rfc/rfc9942.html)
- [RFC 3161 — Time-Stamp Protocol](https://www.rfc-editor.org/rfc/rfc3161.html) · [C2PA Technical Specification](https://spec.c2pa.org/specifications/specifications/2.2/specs/C2PA_Specification)
- [in-toto](https://in-toto.io/) · [SLSA v1.2](https://slsa.dev/spec/v1.2/) · [Sigstore overview](https://docs.sigstore.dev/about/overview/)
- [IETF DISPATCH](https://datatracker.ietf.org/wg/dispatch/about/) · [IETF SECDISPATCH (concluded, merged into DISPATCH)](https://datatracker.ietf.org/wg/secdispatch/about/) · [RFC Editor — Independent Submissions](https://www.rfc-editor.org/about/independent/)
- [arXiv endorsement policy update (21 Jan 2026)](https://blog.arxiv.org/2026/01/21/attention-authors-updated-endorsement-policy/)

**Supply chain, discovery and procurement**

- [PyPI Trusted Publishers](https://docs.pypi.org/trusted-publishers/) · [npm provenance](https://docs.npmjs.com/generating-provenance-statements) · [GitHub Marketplace publishing](https://docs.github.com/en/actions/how-tos/create-and-publish-actions/publish-in-github-marketplace) · [OpenSSF Scorecard](https://securityscorecards.dev/)
- [sitemaps.org protocol](https://www.sitemaps.org/protocol.html) · [IndexNow](https://www.indexnow.org/) · [llmstxt.org](https://llmstxt.org/) · [Schema.org SoftwareApplication](https://schema.org/SoftwareApplication) · [Google software-app structured data](https://developers.google.com/search/docs/appearance/structured-data/software-app)
- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework) · [NIST Generative AI Profile](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence) · [ISO/IEC 42001](https://www.iso.org/standard/81230.html) · [EU AI Act Article 12 (record-keeping)](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-12) · [AICPA SOC 2 exposure drafts](https://www.aicpa.com/resources/download/aicpa-exposure-drafts-proposed-2027-soc-2-trust-services-criteria-and-description-criteria)

**Internal sources**

- [AEGIS_CLAIMS.md](../AEGIS_CLAIMS.md), [WHITEPAPER.md](../WHITEPAPER.md), [WHY_QAT.md](../WHY_QAT.md), [AEGIS.md](../AEGIS.md), [AEGIS_ARCHITECTURE.md](../AEGIS_ARCHITECTURE.md), [BENCHMARKS.md](../BENCHMARKS.md), [THREAT_MODEL.md](../THREAT_MODEL.md), [STANDARDS.md](../STANDARDS.md), [COMPARISON.md](../COMPARISON.md), [VISIBILITY_AUDIT.md](../VISIBILITY_AUDIT.md), [EMAIL_FEEDBACK.md](../EMAIL_FEEDBACK.md), [GITHUB_UNLOCK.md](GITHUB_UNLOCK.md), [GTM.md](GTM.md), [DESIGN_PARTNERS.md](DESIGN_PARTNERS.md), [BUSINESS_MODEL.md](BUSINESS_MODEL.md), [AQABA.md](AQABA.md), [PRESS_KIT.md](PRESS_KIT.md), [LAUNCH_KIT.md](LAUNCH_KIT.md), [RELEASE_NOTES_AEGIS_PREVIEW.md](RELEASE_NOTES_AEGIS_PREVIEW.md), [GITHUB_ACTION.md](../GITHUB_ACTION.md), [HERMETIC.md](../HERMETIC.md), [INTEGRATIONS.md](../INTEGRATIONS.md), [EVIDENCE_ROOM.md](../EVIDENCE_ROOM.md), [ENTERPRISE.md](../ENTERPRISE.md), [bench README](../../bench/aegis-bench-v0/README.md), [red-team report](../../research/08-aegis-redteam.md), [remediation](../../research/08-aegis-redteam-remediation.md), [strategy memo](../../research/06-strategy-and-moat.md), [crypto/receipts research](../../research/01-frontier-cryptography-and-receipts.md).

**Note on external facts:** standards/policies change. Re-check the primary pages before posting, especially X rules, HN guidelines, registry requirements and the EU AI Act timeline in [ENTERPRISE_WEDGE.md](ENTERPRISE_WEDGE.md). Market-size figures are deliberately not used in launch copy; if any are used, cite a primary source and caveat it.
