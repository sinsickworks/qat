# QAT Aegis ecosystem — what exists, what is coming, what is not claimed

**Status page · 2026-12-27 · v2.6.0.** This page describes the open-source QAT Aegis preview, shipped in v2.6.0 (merged from PR #83), and the surrounding QAT tools. It is a map, not a launch claim. If this page and [AEGIS_CLAIMS.md](AEGIS_CLAIMS.md) disagree, the claim ledger wins.

**Canonical repo:** <https://github.com/Yousofalali/qat> · **Merged PR:** <https://github.com/Yousofalali/qat/pull/83> · **Follow-up PR:** <https://github.com/Yousofalali/qat/pull/84> · **Papers:** <https://yousofalali.github.io/qat/papers.html> · **Verification register:** <https://yousofalali.github.io/qat/accreditation.html> · **Browser Lens:** <https://yousofalali.github.io/qat/aegis.html> · **Release:** <https://github.com/Yousofalali/qat/releases/tag/v2.6.0> · **DOI (QAT v2.4.0 archive):** [10.5281/zenodo.25463794](https://doi.org/10.5281/zenodo.25463794)

**Labels used on this page**

| Label | Meaning |
|---|---|
| **LIVE** | Reachable at a public URL on 2026-12-27 (verified 200) or on the canonical repository. |
| **IN TREE** | Code, docs or data are present in this preview tree and covered by the stated tests/docs. Not necessarily merged upstream, published to a registry or audited. |
| **ROADMAP** | Planned or in progress; no public claim until it exists and passes preflight. |
| **NOT CLAIMED** | Explicitly not asserted; do not put it in launch copy. |

**The one-line object:** QAT Aegis turns one bounded agent action into an **effect transaction**: a confined trial copy → an observed, content-addressed file-effect diff → a deterministic policy verdict → an optional commit with preconditions/rollback → a signed proof bundle a third party can recompute offline.

**What is genuinely new here:** not another dashboard, scanner or policy engine. The object under test is the **recomputable receipt of an observed effect** (and, around it, proof-of-finding for MCP, signed human escalation, evidence-room packaging and a composition report). Adjacent categories are complements; see [§4](#4-where-qat-fits--category-map-primary-docs-no-head-to-head-has-been-run).

**The category contrast (revised 2026-12-27 after [BATTLEFIELD.md](BATTLEFIELD.md) / [research/14](../research/14-bigcorp-battlefield.md)):**

- **"Tokens expire; receipts remain verifiable."** Logs, traces and transcripts persist after token expiry, but they are generally vendor-/backend-hosted, unsigned records, not portable signed receipts. After the token, gateway and vendor are gone, can a third party recompute what changed?
- **"Identity at the gate is not an execution record."** Runtime controls, identities, gateways and hosted audit/logs exist — e.g. Microsoft MXC/Agent 365/Entra Agent ID/Purview, Okta Agent Gateway/kill switch, AWS AgentCore Policy, Anthropic hooks/OTel/Compliance API, CloudTrail, Cloud Audit Logs, runtime-security consoles. What is rare in public documentation is an offline, portable, third-party-recomputable receipt of observed effects. **Do not use** "blindness inside the runtime", "zero post-execution proof" or "optional signatures + heavy SIEM plumbing" as universal claims.
- **"WAG + Agent Passport are the authorization half."** WAG = IETF **Workload Authorization Grant** (`draft-carleton-workload-authz-grant-02`, WIMSE-adopted 2026-12-22; co-authors include engineers from Anthropic, OpenAI, Okta, Defakto and Ping Identity); Agent Passport = individual IETF draft `draft-le-agent-passport-03` (**not** an Okta product; does not prove the named build is running). Neither is post-execution proof. Vendors also ship runtime controls, gateways and hosted audit; "half a system" is about the evidence object and must not imply nothing else exists.
- **Related receipt work exists; QAT is not first or only.** [SCITT RFC 9943/9942](https://www.rfc-editor.org/rfc/rfc9943.html); [`draft-noa-scitt-ai-agent-receipt-01`](https://datatracker.ietf.org/doc/draft-noa-scitt-ai-agent-receipt/) (per-action record of what the governed boundary recorded; offline-verifiable; reference implementation + further language verifiers; explicitly **not** a physical-effect claim); [Agent Delegation Receipts](https://datatracker.ietf.org/doc/draft-nelson-agent-delegation-receipts/); Agent Passport. QAT's distinction is **recomputed observed file effects** under a bounded trial/commit transaction for mediated file effects. "Receipt" is not a differentiator.

| | Authorization / identity / runtime records | Post-execution effect evidence (QAT Aegis aim) |
|---|---|---|
| **Examples** | WAG, Agent Passport, DPoP/sender-constrained tokens, gateways, runtime controls, hosted audit/logs (Purview, CloudTrail, Cloud Audit Logs, System Log, Compliance API, OTel) | Aegis receipt + before/after tree roots + effect diff + policy verdict + commit state + signed ledger proof; offline native/WASM verification; signed proxy ledger nodes for routed calls; Lens (Aegis bundles) and in-tree verify-receipt (signed proofs and redacted projections) |
| **Proves** | Who/build was allowed to call at decision time; runtime policies/denials and hosted records of activity | What the mediated action actually changed, under which policy, with what commit outcome (F2); allow/deny decisions for QAT-mediated calls |
| **Does not, by itself, prove** | An offline, portable, third-party-recomputable effect receipt; a binding from the authorization artifact to observed effects. Hosted logs are not portable signed receipts. | That the recorder/host was honest; coverage of unproxied tools/syscalls/network; that the policy was wise; identity without a key pin; WAG/Agent Passport binding (not implemented) |
| **After expiry** | Token no longer usable; logs/transcripts may remain in the vendor/customer backend, usually unsigned and account-gated | Receipt remains verifiable offline under its trust model (self-consistent unless the ledger key is pinned); binding proves the authorization context in force, not token validity at verification time |
| **QAT today vs not shipped** | QAT is not an identity/authorization provider; **no DPoP, token/passport validation, mandatory or full WAG/Agent-Passport binding, or cross-call chain is shipped** (PR #84 adds an optional preview hash-only digest commitment) | **Shipped in v2.6.0, plus PR #84 preview binding:** Aegis preview (file contents only), signed proxy decisions for routed calls, BLAKE3+SHA-256 commitments, offline native + WASM verification, `qat.redacted-proof/1` (unsigned, not encryption), Lens (40 tests; published on the docs site), `verify-receipt` (22 tests passing, including 12 headless-browser checks; in tree, **not hosted**). **Not shipped:** WAG-token-hash / Agent-Passport-digest binding in the Aegis receipt (C1 not met), per-call Merkle chain, TEE, PQC, external anchors/witness, independent verifier/audit |

**Scoped counter-position:** for calls routed through `qat proxy`/`wrap`, each `tools/call` decision — allow **and** deny — is a signed `observed` ledger node (raw arguments stored only as BLAKE3+SHA-256 digests) in a hash-chained, parent-linked Merkle-DAG; `qat proof verify` checks it offline; the `qat-verify-wasm` module verifies the ledger in WASM; `qat proof redact` writes `qat.redacted-proof/1` (salted per-field BLAKE3 commitments, optional openings; **unsigned, not encryption, not zero-knowledge**); `docs/verify-receipt.html` (in tree, 22 tests passing, not hosted; signed `.qat-proof` and `qat.redacted-proof/1` only) adds a browser check. It covers **only QAT-mediated calls**: unproxied tools, the agent's own shell and syscalls are not observed; Aegis does not observe network/process/message/payment effects. The receipt is **not hardware-attested**; the recorder/host is trusted; verification without a pinned ledger key is self-consistent, not identity. Do not say "every tool call", "all syscalls", "hardware-attested", "TEE", "PQC", "DPoP", "WAG binding" or "cross-call chain" as shipped features.

**The "WAG + Agent Passport = Half a System" challenge.** **WAG** is the IETF Workload Authorization Grant (`draft-carleton-workload-authz-grant-02`; WIMSE-adopted 2026-12-22; co-authors include engineers from Anthropic, OpenAI, Okta, Defakto and Ping Identity). **Agent Passport** is the individual IETF draft `draft-le-agent-passport-03` (not an Okta product). They are the authorization/identity half; **neither is post-execution proof**. Vendors also ship runtime controls, gateways and hosted audit/logs — "half a system" does not mean nothing else exists. The challenge invites any WAG / Agent Passport / gateway / runtime-control / hosted-audit team to submit a post-execution receipt that **binds the WAG token hash or Agent Passport digest to observed effects**, so it still proves which authorization artifact was used after token expiry. **QAT has an optional preview hash-only digest commitment in Aegis v0 (C1 partial); validated, mandatory or full binding is not implemented** — it is a spec requirement/prototype; this is an invitation to build/compare, not a superiority claim. Related receipts exist (SCITT, NOA action receipts, delegation receipts); QAT is not first/only. Addressed professionally to Anthropic, OpenAI, Okta and any WAG/Agent Passport/runtime team; no mockery, no unverified product claims, no @-tags, no mass contact, no account access assumed; not posted. Rules, scoring, QAT's self-score and exact GitHub issue/PR text: [WAG_PASSPORT_CHALLENGE.md](launch/WAG_PASSPORT_CHALLENGE.md). **One-line copy:** *"WAG + Agent Passport are the authorization half. Show us the post-execution proof."* Nothing has been posted.

---

## 1. Architecture at a glance

```text
 INTERCEPTION SURFACES                          EVIDENCE / VERIFICATION
 ┌──────────────────────────────────────┐       ┌────────────────────────────────────────┐
 │ qat aegis run --workspace . -- <cmd> │       │ Native verifier (14 named checks)      │
 │ qat aegis demo / verify / compose    │       │ Browser Lens: WebCrypto recomputation  │
 │ Python guard + Node client           │       │   + WASM Sijill ledger verification    │
 │ framework adapters (sample-only)     │       │ qat aegis-hud (local readiness check)  │
 │ MCP gate: qat proxy / wrap /         │       │ qat evidence-room (offline kit)        │
 │   proxy-http; qat-oracle MCP         │       │ qat-probe (MCP proof-of-finding)       │
 │ CI: composite Action / CLI verify    │       │ qat-oracle (signed human decisions)    │
 └───────────────────┬──────────────────┘       │ qat aegis compose (post-hoc aggregate) │
                     │                          │ evidence engine (proof-carrying change)│
                     ▼                          └───────────────────┬────────────────────┘
 ┌──────────────────────────────────────┐                           │
 │ EFFECT KERNEL                        │                           │
 │ snapshot → confined trial copy       │                           │
 │ program runs under OS confinement    │                           │
 │ diff real file effects               │                           │
 │ policy rules on effects              │                           │
 │ commit (preconditions/rollback) or   │                           │
 │ rollback; fresh per-tx ledger        │                           │
 └───────────────────┬──────────────────┘                           │
                     │ signed bundle + proof + trees                 │
                     ▼                                               ▼
 ┌──────────────────────────────────────────────────────────────────────────────────────────┐
 │ TRUST ANCHORS (ROADMAP — none shipped in Aegis v0)                                       │
 │ RFC 3161 timestamp · SCITT/COSE receipt (RFC 9943/9942) · transparency log / witness ·   │
 │ TEE or remote attestation · key ceremony/pinning at scale                                │
 └──────────────────────────────────────────────────────────────────────────────────────────┘
```

**Trust boundary in one sentence:** F2 evidence trusts the recorder/host; a valid bundle proves internal consistency and the signed observations under the embedded key (pin the key out of band for identity), not that the recorded actions were desirable or that nothing happened outside the observed file surface. See [THREAT_MODEL.md](THREAT_MODEL.md), [AEGIS.md](AEGIS.md) §6 and [AEGIS_CLAIMS.md](AEGIS_CLAIMS.md).

---

## 2. Status: LIVE / IN TREE / ROADMAP / NOT CLAIMED

### 2.1 LIVE

| Surface | What it is | Evidence / note |
|---|---|---|
| **[Proof Theatre](https://yousofalali.github.io/qat/aegis.html)** | Browser Lens: replay effects, recompute receipt/roots/diff/policy/commit in WebCrypto, verify Sijill ledger in WASM, forge lab | Published from `main`; 15 checks on the sample; **preview** |
| **[Aegis overview](https://yousofalali.github.io/qat/aegis-overview.html)** · **[white paper](https://yousofalali.github.io/qat/whitepaper.html)** | Product story, limits, thesis, falsifiers | Published from `main` |
| **PR #83** | Aegis review thread on the canonical repo | Merged; [PR #83](https://github.com/Yousofalali/qat/pull/83) |
| **v2.6.0 release** | Source, Windows/Linux/macOS assets, SBOM and checksums | [v2.6.0](https://github.com/Yousofalali/qat/releases/tag/v2.6.0) — stable release; Aegis remains a research preview |

### 2.2 IN TREE (in v2.6.0; research preview; not audited; not on registries unless stated)

| Piece | What it does | Evidence / boundary | More |
|---|---|---|---|
| **Aegis kernel** (`qat-aegis`) | Snapshot, confined trial, real-effect diff, deterministic policy on effects, optional commit/rollback, signed receipt + tree manifests + Sijill proof, optional preview hash-only authorization digest | 48 tests on Windows (22 unit + 15 integration + 11 composition); 14 checks unbound / 15 bound; file-content effects only; trusted recorder; optimistic, not crash-atomic; metadata not an effect; non-Windows commit race remains | [AEGIS.md](AEGIS.md) · [AEGIS_ARCHITECTURE.md](AEGIS_ARCHITECTURE.md) · [red-team report](../research/08-aegis-redteam.md) · [remediation](../research/08-aegis-redteam-remediation.md) |
| **Aegis CLI** | `qat aegis run`, `demo`, `verify`, `compose`; `--confine required|auto|off`; `--public-key` pin | In the v2.6.0 CLI assets; `qat-probe`/`qat-oracle` are source-built; Linux confinement not runtime-verified on the build host | [AEGIS.md](AEGIS.md) · [COMMANDS.md](COMMANDS.md) |
| **Browser Lens / Proof Theatre** | Independent browser-side recomputation + WASM ledger verification + tamper lab for Aegis demo bundles | **40 tests passing**; companion verifier; integer cap ±2^53−1; not an audit; published on the docs site | [docs/aegis.html](aegis.html) · [docs/aegis.js](aegis.js) · [AEGIS_CLAIMS.md](AEGIS_CLAIMS.md) |
| **Receipt verifier** (`docs/verify-receipt.html`) | In-browser verifier for signed `.qat-proof` and `qat.redacted-proof/1` (with original + pinned key); WebCrypto/WASM + BLAKE3; zero network after load | **22 tests passing, including 12 headless-browser checks** (10 core/Node + 12 browser; verified 2026-12-27); live on canonical Pages; `verify.steadywrk.app` does not resolve; **not** an Aegis effect-receipt, DPoP or chain verifier; not an independent audit | [VERIFY_RECEIPT.md](VERIFY_RECEIPT.md) · [verify-receipt.html](verify-receipt.html) · [verify-receipt.js](verify-receipt.js) |
| **Compose** | Verifies multiple bundles, aggregates **committed** transactions, applies cumulative file/byte/actor/duplicate policy | 11 tests; deterministic report, **not signed**, post-hoc only; not a live gate or semantic composition | [COMPOSITION.md](COMPOSITION.md) |
| **Probe** (`qat-probe`) | Deterministic stdio-MCP harness with canary-effect oracle; minimized, redacted, signed proof-of-finding | **36 tests** (29 unit + 7 integration; re-run 2026-12-27); local authorized fixtures; 18-case corpus; not a CVE/CNA, full scanner, LLM judge or proof of absence | [PROBE.md](PROBE.md) |
| **Oracle** (`qat-oracle`) | `human.escalate_signed` and related MCP tools; separate request/operator keys; risk tiers; TTL; offline verification | 47 checks; local single-operator; no quorum, stake, SLA, trusted time, hardware attestation or competence proof | [ORACLE.md](ORACLE.md) |
| **Evidence engine / Continuum** | Claims-as-code, signed verification receipts, fail-closed gate, deterministic changelog | 56 tests; PR #84 rebuild passes 6/6 checks and 5/5 claims including strict bound-sample verification; ephemeral demo key, self-consistent, not anchored | [RELEASE_EVIDENCE.md](RELEASE_EVIDENCE.md) · [tools/evidence/README.md](../tools/evidence/README.md) |
| **Aegis HUD** (`qat aegis-hud`) | Live terminal readiness self-check: allowed/blocked bundles, tampered sample, composition, host confinement probe | 9 HUD unit tests; CLI library 137 passing; output is a local self-check, **not signed evidence or an audit** | [AEGIS_HUD.md](AEGIS_HUD.md) |
| **25-case attack range** | 25 evidence-bundle tamper/forgery/replay cases against the real verifier + valid control; raw JSON/MD; split-screen video; page | Run record: commit `a301b939`, 25/25 rejected, rejected checks cover all 14 verifier checks exercised, control + blocked baseline valid, exit 0; **self-run harness, not an audit, not an OS-sandbox-escape test**; lab README/case matrix and scope statement exist; SRT/transcript still to be added | [attack-range page](aegis-attack-range.html) · [lab README](../labs/aegis-attack-range/README.md) · [raw results](../labs/aegis-attack-range/results/attack-range-25.md) · [JSON](../labs/aegis-attack-range/results/attack-range-25.json) · [harness](../labs/aegis-attack-range/run_attack_range.py) · [video](assets/aegis/attack-range/aegis-attack-range-25.mp4) |
| **AEGIS-Bench v0** | Local self-measurement harness: suites, verifier, tamper sample, compose, red-team regression scripts | 11/11 local scenarios at `4e57506`, one Windows host, author-run; not a competitive benchmark, no independent reproduction; optional phases may skip | [bench README](../bench/aegis-bench-v0/README.md) · [local results](../bench/aegis-bench-v0/results/AEGIS-BENCH-local-2026-12-27.md) |
| **Python guard** (`integrations/python`) | `guard_tool` / `guard_command` wrap a trial action builder around `qat aegis run`; returns decision, effects, bundle/proof | 12 guard tests + 4 adapter/dispatcher tests against the real binary; **process-level interception for routed actions only**; no syscall interception; unpublished | [INTEGRATIONS.md](INTEGRATIONS.md) · [integrations/README.md](../integrations/README.md) |
| **Node client** (`sdks/node`) | ESM wrapper: `guardTool`, `guardCommand`, `verifyBundle`, `composeBundles` | 8 tests; synchronous (`spawnSync`); package `private: true`; **unpublished**; no CLI `bin` | [sdks/node/README.md](../sdks/node/README.md) |
| **Python thin client** (`sdks/python`) | Convenience wrapper for `demo`/`verify`/`compose`/`run` | 7 tests; delegates to the Rust binary; **not an independent verifier**; not on PyPI | [sdks/python/README.md](../sdks/python/README.md) |
| **Framework adapter samples** | LangGraph, CrewAI, OpenAI Agents SDK, Claude Agent SDK, MCP-Python, generic dispatcher | Handler cores tested with real qat; **framework wiring not executed against the external frameworks**; sample-only, not official integrations | [INTEGRATIONS.md](INTEGRATIONS.md) §6 |
| **MCP gate** (`qat proxy`, `qat wrap`, `qat proxy-http`) | Pre-action `tools/call` gate; signed ledger/proof; remote Streamable-HTTP preview | In tree; 5 proxy-http end-to-end tests; **137 CLI lib tests** (incl. 9 HUD); each routed decision is a signed `observed` ledger node; not Aegis post-effect proof; no OAuth/SSE; strict read-only default policy; does not cover unproxied tools or the agent's built-in shell | [HTTP_PROXY.md](HTTP_PROXY.md) · [WRAP.md](WRAP.md) · [mcp/README.md](../mcp/README.md) |
| **Claude plugin + skill** | Skill + read-only MCP server + demo workflow; install line for Claude Code | In tree; locally validated; **not submitted to an official marketplace** | [INTEGRATIONS.md](INTEGRATIONS.md) §8 · [skills/qat/SKILL.md](../skills/qat/SKILL.md) |
| **Composite GitHub Action** | Builds verifier from checkout, verifies an `.aegis.json` bundle, fails closed | In tree; not on Marketplace; not exercised in hosted CI; builds from source; pin to a commit SHA | [GITHUB_ACTION.md](GITHUB_ACTION.md) · [`.github/actions/qat-aegis-verify`](../.github/actions/qat-aegis-verify/action.yml) |
| **Offline evidence room** | `qat evidence-room export/verify`: proof, pinned key, binary, WASM, offline HTML, SHA256SUMS; no external URLs | In tree for Sijill proofs; **test Aegis-bundle compatibility before claiming it** | [EVIDENCE_ROOM.md](EVIDENCE_ROOM.md) |
| **Hermetic release verifier** | `scripts/verify-release.ps1`: zip hash, extract, verify examples, compose, demo; no network | In tree; passed on preview `.2` zip; not bit-for-bit reproducible | [HERMETIC.md](HERMETIC.md) |
| **Specs + conformance vectors** | Sijill draft; Aegis effect-receipt draft-00 + `.txt`; negative vectors in draft; fixtures in tree | Personal drafts — **not IETF submissions**; describe pre-remediation semantics in places; no SCITT conformance | [specs/README.md](specs/README.md) · [Aegis draft](specs/draft-almalkawi-qat-aegis-effect-receipts-00.md) |
| **Docs, claims, discovery** | Claim ledger, threat model, standards map, comparison, `llms.txt`, sitemap, robots, JSON-LD on Lens/overview/whitepaper | Canonical/OG URLs now point at the canonical repo and Pages site; `llms.txt` and version lines are current for v2.6.0; IndexNow key exists but was not submitted | [AEGIS_CLAIMS.md](AEGIS_CLAIMS.md) · [STANDARDS.md](STANDARDS.md) · [COMPARISON.md](COMPARISON.md) · [llms.txt](llms.txt) · [sitemap.xml](sitemap.xml) |
| **Research** | Research notes incl. red-team report/remediation, receipt standards, sandboxing and strategy | Internal research, not peer-reviewed; primary-source graded where stated | Start with the [red-team report](../research/08-aegis-redteam.md), [strategy memo](../research/06-strategy-and-moat.md), [frontier cryptography/receipts](../research/01-frontier-cryptography-and-receipts.md) |
| **Launch drafts** | [Show HN](launch/SHOW_HN.md), [X thread](launch/X_THREAD.md), [launch mechanics](launch/LAUNCH_MECHANICS.md), [enterprise wedge](launch/ENTERPRISE_WEDGE.md), [GTM](launch/GTM.md), [design partners](launch/DESIGN_PARTNERS.md), [press kit](launch/PRESS_KIT.md) | Drafts only; nothing posted/sent; owner authorisation required | [launch/README.md](launch/README.md) |

### 2.3 ROADMAP (planned; not a claim)

- **Upstream merge and release:** PR #83 → canonical release/Pages; social preview upload; upstream topics/description; signed tags.
- **Distribution:** PyPI (`qat-aegis-guard` working name), npm (`qat-aegis`, private today), MCP registry publication, Claude plugin marketplace, GitHub Action Marketplace, container image/Homebrew/winget after a stable release. **None is published today.**
- **Independent verifier:** a second-language implementation written from the spec/vectors, with a published parity report. **Absent today.**
- **External review/audit:** external red team and code review, published with consent. **Absent today.**
- **Typed effects:** network, process, xattr/ACL/mode, messages, payments, browser/computer-use — each with coverage statements and negative tests. **Aegis v0 is file-content only.**
- **Signed composition / live gate:** signed composition receipts, causal lineage, a pre-action composition gate. **Today: deterministic post-hoc report only.**
- **Trust anchors (F3):** RFC 3161 timestamp, SCITT/COSE receipt mapping, transparency log/witness, key ceremony, TEE attestation. **None shipped in Aegis v0.**
- **Evidence at scale:** persistent Aegis ledger, retention/legal hold, key pinning across transactions, SSO/RBAC, fleet evidence room. **Not shipped.**
- **Claim receipts:** AI red-team claim-receipt format, prototype and pilot. **Design brief only** ([AI_REDTEAM_EVIDENCE.md](AI_REDTEAM_EVIDENCE.md)).
- **AEGIS-Bench v1:** pre-registered comparative evaluation with external entrants and independent reproduction. **Not done.**
- **Attack-range hardening:** per-case README, case-to-check mapping in a public index, independent reproduction, new cases; potential separate lab repo if reused.
- **Citation/constellation:** Aegis preview DOI, `Dataset`/`SoftwareSourceCode` JSON-LD, arXiv/tech report, DISPATCH engagement. **Not done.**
- **Enterprise:** evidence-room pilots, procurement artefacts, audit/DPA/SBOM/signing; 2–3 design partners first. **No customers or revenue today**; see [ENTERPRISE_WEDGE.md](launch/ENTERPRISE_WEDGE.md).

### 2.4 NOT CLAIMED (do not put these in a headline)

- Not independently audited; not production-ready; not "enterprise-ready"; not a certified or "QAT Verified" product; no SOC 2 / ISO 27001 / ISO 42001 / FedRAMP / HIPAA / EU AI Act certification or compliance opinion.
- Not an IETF standard, not SCITT-conformant, not an RFC; the drafts are personal drafts; SCITT list is not the venue; current IETF route is DISPATCH.
- Not zero-knowledge, not hardware-attested, not TEE-backed, not quantum-resistant; `qat-zk` is commitment-based selective disclosure (**not** zero-knowledge).
- Not a sandbox for arbitrary code; not a general guardrail/content filter; not a scanner; not an LLM; not an observability platform; not a build-provenance system; not an eval harness.
- Not a guarantee that all agent effects are covered; v0 does not observe network/process/message/payment/screen effects; metadata is not an effect; excluded paths are invisible; trusted recorder; no persistent Aegis ledger; no external anchor/witness.
- No category dominance, "best", "#1", "unbreakable", "world-class", "first/only" claim. No competitor comparison has been run; the attack range and AEGIS-Bench v0 are self-run.
- No customer, design partner, revenue, funding, audit, press coverage, government endorsement, security clearance, insurance, insurer/broker partnership or lab endorsement. Pliny/BT6/Anthropic/CSA/IETF do not endorse or partner with QAT; research is analysis, not affiliation.
- Not insured; not legal advice; no custodian/escrow/licensed financial service; no token/custody.

For the full boundary list, read [AEGIS_CLAIMS.md](AEGIS_CLAIMS.md) and [THREAT_MODEL.md](THREAT_MODEL.md).

---

## 3. How the pieces compose (one workflow at a time)

| If you want to… | Use | It does | It does not |
|---|---|---|---|
| Prove what one file-changing command changed | `qat aegis run` → `verify` | Trial copy, file-effect diff, policy on effects, commit/rollback, signed bundle | Observe network/process/payment effects; cover un-routed commands; attest the host |
| See it without installing | [Live Lens](https://yousofalali.github.io/qat/aegis.html) | Replay + WebCrypto recomputation + WASM ledger check + forge lab | Audit you; verify beyond its integer range; replace the native verifier |
| Check a bundle offline on a reviewer's machine | `qat aegis verify`; `qat evidence-room` | 14 named checks; pinned-key option; self-contained kit | Prove the recorder was honest; establish who signed without a key pin |
| Gate MCP tool calls before a server | `qat proxy` / `qat wrap` / `qat proxy-http` | Allow/deny at `tools/call`; signed ledger/proof | Prove post-effect state; cover tools that bypass the proxy; content safety |
| Get a deterministic MCP finding proof | `qat-probe` | Canary-effect oracle; minimized/redacted signed proof-of-finding | Replace a scanner/CVE process/LLM judge; prove absence |
| Bind a human decision to an action | `qat-oracle` (`human.escalate_signed`) | Separate keys, risk tiers, TTL, offline verification | Prove the operator was competent/unbiased/insured; provide a quorum/SLA |
| Aggregate effects across agents | `qat aegis compose` | Verify inputs; aggregate committed effects; cumulative policy | Sign a composition; gate live actions; semantic reasoning |
| Prove release claims | `tools/evidence` + `qat proof verify` | Claims-as-code, receipts, changelog, fail-closed gate | Independently anchor the bundle (demo key, self-consistent) |
| Check local readiness | `qat aegis-hud` | Re-runs real local checks on shipped samples; PASS/FAIL; JSON | Constitute a signed report or external audit |
| Challenge the verifier | [Attack range](aegis-attack-range.html) / `labs/aegis-attack-range` | 25 defined tamper/forgery/replay cases + valid control; raw output; video | Prove completeness, security or superiority |
| Repeated self-measurement | [AEGIS-Bench v0](../bench/aegis-bench-v0/README.md) | Suites, verifier, tamper, compose, red-team regression scripts on one host | Rank competitors; independent reproduction |
| Route a framework tool call through the guard | Python/Node guards + samples | Wrap a trial action builder around `qat aegis run`; return decision/evidence | Intercept syscalls or unguarded tools; replace the framework's own policy |
| Put evidence in CI | Composite Action / CLI | Fail closed on an invalid bundle; pinned-key check | Sign/provenance-verify QAT; run without Rust/crates.io today |

**The evidence ladder (F0–F4):** telemetry (F0) → signed record (F1) → recomputable effect proof (F2, shipped in preview) → anchored/witnessed (F3, planned) → named human with authority/remedy (F4, local Oracle prototype only). Most agent products sell F0/F1 as trust; F2 is the technical core; F3/F4 are needed for recourse and are not done.

---

## 4. Where QAT fits — category map (primary docs; no head-to-head has been run)

QAT is **not** a replacement for these categories. It adds a receipt object that a reviewer can recompute. The full category map, complements/gaps and the list of comparative claims that would need a fair test are in [LAUNCH_MECHANICS.md](launch/LAUNCH_MECHANICS.md) §3.

| Category (primary docs) | What it optimises | QAT relation / gap |
|---|---|---|
| **Agent observability / logging** — [LangSmith](https://docs.langchain.com/langsmith/observability), [AgentOps](https://docs.agentops.ai/v2/introduction), [Arize Phoenix](https://arize.com/docs/phoenix) | Traces, spans, dashboards, evals, debugging | QAT adds a post-effect receipt + offline verifier; it is **not** an observability platform; a trace export and a recomputable effect receipt are different objects |
| **Pre-action guardrails** — [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/guardrails/), [Microsoft Foundry](https://learn.microsoft.com/en-us/azure/foundry/guardrails/guardrails-overview), [NVIDIA NeMo Guardrails](https://docs.nvidia.com/nemo/guardrails/about-nemo-guardrails-library/overview), [Meta LlamaFirewall](https://meta-llama.github.io/PurpleLlama/LlamaFirewall/) | Blocking/flagging content, injections and unsafe calls; policy orchestration | QAT proves what a bounded action changed and whether the observed effect was allowed; it is **not** content safety or a prompt-injection filter; use both |
| **Sandboxes / isolation** — [E2B](https://docs.e2b.dev/), [Daytona](https://www.daytona.io/docs/), [Firecracker](https://firecracker-microvm.github.io/) | Hard isolation and lifecycle for untrusted code | QAT's trial uses OS confinement but is **not** a general-purpose sandbox; use a VM/container for hard isolation and QAT for the effect receipt |
| **Build provenance / supply chain** — [SLSA](https://slsa.dev/spec/v1.2/), [in-toto](https://in-toto.io/), [Sigstore](https://docs.sigstore.dev/about/overview/) | Provenance/signing of software artifacts | Different object: QAT is for agent actions; QAT's own releases still need signing/provenance; interop/anchoring is roadmap |
| **AI eval / red-team harnesses** — [Inspect](https://inspect.aisi.org.uk/) (incl. [experimental tamper-evident logs](https://inspect.aisi.org.uk/tamper-evident-logs.html)), [garak](https://reference.garak.ai/en/latest/), [promptfoo](https://www.promptfoo.dev/docs/red-team/) | Systematic probing, scoring, regression testing, reports | QAT is not an eval platform; Probe is a narrow authorized MCP canary proof-of-finding; Inspect's own tamper-evident logs are a separate design; no "QAT makes evals tamper-evident" claim |
| **Authorization / identity / delegation** — [WAG `draft-carleton-workload-authz-grant-02`](https://datatracker.ietf.org/doc/draft-carleton-workload-authz-grant/) (IETF Workload Authorization Grant; WIMSE-adopted 2026-12-22), [Agent Passport `draft-le-agent-passport-03`](https://datatracker.ietf.org/doc/draft-le-agent-passport/) (individual IETF draft; **not** an Okta product), [Agent Delegation Receipts](https://datatracker.ietf.org/doc/draft-nelson-agent-delegation-receipts/), [DPoP RFC 9449](https://www.rfc-editor.org/rfc/rfc9449.html) | Call-time identity/authorization/delegation; who may call now; scope/expiry/revocation | Complements, not observed-effect receipts. **QAT does not ship DPoP/OAuth or validated/mandatory WAG/Agent Passport binding**; PR #84 adds an optional preview hash-only digest commitment (C1 partial) and full binding remains proposed. QAT is not first/only in receipts. |
| **Runtime controls, gateways and hosted audit/logs** — Microsoft MXC/Agent 365/Entra Agent ID/Purview, Okta Agent Gateway/kill switch, AWS AgentCore Policy, Anthropic hooks/OTel/Compliance API, CloudTrail, Cloud Audit Logs, Okta System Log, runtime-security consoles ([BATTLEFIELD](BATTLEFIELD.md) §3; [research/14](../research/14-bigcorp-battlefield.md)) | Enforce/observe/block inside the run; hosted records of decisions, tool calls, transcripts and policy hits | Vendors are **not** "blind inside the runtime"; runtime controls and hosted audit exist and are useful. Hosted logs are generally unsigned by design and not portable receipts. QAT adds a narrow, offline-recomputable file-effect receipt for mediated actions; it does not replace gateways/SIEMs or cover every tool call. |
| **Evidence standards/anchors** — [SCITT RFC 9943](https://www.rfc-editor.org/rfc/rfc9943.html) / [RFC 9942](https://www.rfc-editor.org/rfc/rfc9942.html), [`draft-noa-scitt-ai-agent-receipt-01`](https://datatracker.ietf.org/doc/draft-noa-scitt-ai-agent-receipt/) (per-action record of the issuer's account; offline-verifiable; explicitly **not** a physical-effect claim), [RFC 3161](https://www.rfc-editor.org/rfc/rfc3161.html), [C2PA](https://spec.c2pa.org/specifications/specifications/2.2/specs/C2PA_Specification) | Formats, transparency services, timestamps, media provenance, per-action issuer records | **Receipts exist in several forms; QAT is not first or only.** QAT is a draft implementation/profile; **not** SCITT-conformant, not an RFC, no anchor/witness shipped; its difference is recomputed observed file effects under a bounded trial/commit transaction. Mapping is roadmap. |

**What QAT is not, in one line:** not an observability platform, content firewall, general sandbox, build-provenance system, eval harness, scanner, certification body, insurer or government programme.

---

## 5. Integration surfaces and ecosystem targets

### 5.1 What works today (tested / in tree)

- **CLI:** `qat aegis run/demo/verify/compose`; `qat aegis-hud`; `qat evidence-room`; `qat proof verify`; `qat probe`; `qat-oracle`.
- **Guards/SDKs:** Python guard (12 tests + 4 adapter/dispatcher tests), Node client (8 tests), Python thin client (7 tests). **Unpublished** to PyPI/npm; nothing on registries.
- **Framework hook points (primary docs):** [LangChain/LangGraph human-in-the-loop](https://docs.langchain.com/oss/python/langchain/human-in-the-loop) and [guardrails](https://docs.langchain.com/oss/python/langchain/guardrails); [CrewAI execution hooks](https://docs.crewai.com/v1.15.55/en/learn/execution-hooks); [OpenAI Agents SDK guardrails](https://openai.github.io/openai-agents-python/guardrails/) / tool guardrails; [Claude Agent SDK hooks](https://code.claude.com/docs/en/agent-sdk/hooks) and [permissions](https://docs.anthropic.com/en/docs/claude-code/agent-sdk/permissions); [MCP tools spec](https://modelcontextprotocol.io/specification/2025-06-18/server/tools). **Sample adapters exist; framework wiring was not executed against the external frameworks** ([INTEGRATIONS.md](INTEGRATIONS.md) §6).
- **MCP:** `qat proxy`, `qat wrap`, `qat proxy-http`; plugin/skill; Oracle MCP server.
- **CI:** composite Action (in tree, not Marketplace; builds from source); release verifier.
- **Offline:** Lens; `qat evidence-room`; `verify-release.ps1`.

### 5.2 Candidate upstream integration targets (no external PRs opened; no maintainers contacted)

| Target | Fit | Precondition / honest note |
|---|---|---|
| **Gateway/harness evidence sidecar** | Pre-action authority + post-effect receipt | Build and test a sidecar; design partner; never bypass gateway policy |
| **LangGraph/LangChain recipe** | Human-in-the-loop approval + guarded trial/commit | Docs say new integrations are not accepted to LangChain core repos; publish as an independent package/recipe; don't call it official |
| **CrewAI tool recipe** | Before/after tool-call hooks + guarded tool | Follow `crewAIInc/crewAI-tools` building checklist if proposing a tool; test against real CrewAI |
| **OpenAI Agents SDK function-tool sample** | Tool guardrails wrap function tools | Hosted/built-in tools do not use that guardrail pipeline; document the gap; test with real SDK |
| **Claude Agent SDK `PreToolUse` sample** | Route/deny direct write/shell tools; guarded tool does the write | Hook is routing/defect-prevention, not an OS sandbox; remove built-ins or deny them; test with real SDK |
| **GitHub Action Marketplace** | CI verification for `.aegis.json` | Needs Marketplace metadata/release binary path; pin to commit SHA; not on Marketplace today |
| **PyPI / npm / MCP registry / plugin marketplace** | Distribution | MCP Registry metadata-only entry is published; PyPI/npm packages and Marketplace listing are not. Packages still need tested artifacts, trusted publishing/provenance, naming harmonisation and review. |
| **Awesome-lists / directories** | Discoverability | Only where genuinely relevant; read contribution rules; no mass PRs; no paid placement (see L4) |

**PR kit:** [INTEGRATION_PRS.md](launch/INTEGRATION_PRS.md) exists with per-candidate research, PR templates and anti-spam rules. No external PRs, issues or comments were opened for this preview; no maintainers were contacted.

### 5.3 "Becoming a dependency" ladder

1. **Evidence exists** — branch, tests, spec, sample, claims. *(Today, partly.)*
2. **Consumable artefact** — release, Action, SDK, plugin, MCP server, signed verifier. *(In tree; mostly unpublished.)*
3. **Relied-on component** — a third party pins the Action by SHA, imports the SDK, runs the proxy/guard, or embeds the evidence object; a repo test consumes a QAT artefact. *(Not yet.)*
4. **Default / profile** — gateway sidecar, framework recipe, independent verifier, standard profile, procurement acceptance. *(Roadmap.)*

The measure is third-party use and independent verification, not stars. The full L3 plan (supply-chain hardening, publication order, anti-patterns) is [LAUNCH_MECHANICS.md](launch/LAUNCH_MECHANICS.md) §4.

---

## 6. Multi-repo constellation and citation plan

**Principle:** one canonical source of truth per object; many citable surfaces; no duplicate competing numbers. Do not create a new repo/page until it has distinct content someone else can use (data, vectors, a testbed, a case study) and an owner.

| Node | Now | Planned home / rule | Canonical / citation |
|---|---|---|---|
| **Core repo, docs, claims, spec, research** | `Yousofalali/qat` + preview branch | Keep in the monorepo while the team is small; upstream is canonical | `CITATION.cff`, tag/commit, [AEGIS_CLAIMS.md](AEGIS_CLAIMS.md) |
| **Attack range** | `labs/aegis-attack-range`, [page](aegis-attack-range.html), [video](assets/aegis/attack-range/aegis-attack-range-25.mp4) | Stay in `labs/` while it is one harness; split only if it becomes a reusable challenge suite | Harness version + case count + run record (`attack-range-25.json`); label self-run/not audit |
| **AEGIS-Bench** | `bench/aegis-bench-v0` | v1 data goes to a versioned dataset (Zenodo/OSF or similar) with a DOI only after the protocol is frozen and independently evaluated | Run label + commit + host + raw JSON; `Dataset` JSON-LD when stable |
| **Spec + conformance vectors** | `docs/specs/` + fixtures | Consider a separate conformance repo only when there are 2+ independent implementers; keep the spec draft in sync with code | Draft name/version/date + commit; no "standard" claim |
| **Independent verifier** | Absent | Third-party repo first; QAT documents the result, does not write the "independent" verifier | Implementation repo + parity report; disagreements published |
| **Witness / anchor testbed** | Local `qat-witness` only | Separate repo/service only when a public testbed exists; publish keys, roots, uptime, rate limits | Endpoint + key fingerprint + root history; not production/SCITT |
| **AI claim receipts** | Design brief only | Prototype + pilot first; then a format note | Design brief + version; no product claim |
| **Design-partner case studies** | None | `docs/case-studies/` (planned) or the partner's site; only with written consent; anonymise on request | Case URL/DOI + approval; publish failures too |
| **DOI** | [QAT v2.4.0 archived](https://doi.org/10.5281/zenodo.25463794) | Aegis preview DOI after upstream release; update [CITATION.cff](../CITATION.cff), [llms.txt](llms.txt) and release notes | Version DOI + concept DOI; do not mint a DOI for an unmerged/unreleased tree |
| **Standards drafts** | Personal drafts in `docs/specs/` | Datatracker only after a human submission; current IETF route is [DISPATCH](https://datatracker.ietf.org/wg/dispatch/about/) (SECDISPATCH concluded/merged); Independent Stream has caveats; **not SCITT** | Draft name/version/date + Datatracker URL once real; no IETF claim |

**Metadata and discovery (current vs planned):**

- **Current:** `SoftwareApplication` JSON-LD on [aegis.html](aegis.html) and [aegis-overview.html](aegis-overview.html); `TechArticle` on [whitepaper.html](whitepaper.html); OG/Twitter tags; [sitemap.xml](sitemap.xml), [robots.txt](robots.txt); root and docs `llms.txt`/`llms-full.txt`; IndexNow key present but **not submitted**.
- **Planned:** `SoftwareSourceCode` for the repo; `Dataset` for benchmark data; `Report`/`TechArticle` for the attack range and spec; `FAQPage` for a concise Aegis FAQ; `Organization`/`Person` for STEADYWORK/Yousof; `version`/`license`/`citation`/`sameAs`/`identifier` fields. Use [Schema.org SoftwareApplication](https://schema.org/SoftwareApplication) and Google's [software-app structured data](https://developers.google.com/search/docs/appearance/structured-data/software-app) guidance; schema must match visible content; no fake ratings/reviews/awards.
- **Resolved for v2.6.0:** canonical/OG/JSON-LD URLs now point at the canonical repo and Pages site; `llms.txt`, release links and version fields are current; the archived DOI remains `10.5281/zenodo.25463794`.
- **Standards route:** [DISPATCH](https://datatracker.ietf.org/wg/dispatch/about/) is the current IETF front door; [SECDISPATCH](https://datatracker.ietf.org/wg/secdispatch/about/) has concluded and merged into DISPATCH. The [Independent Submissions Stream](https://www.rfc-editor.org/about/independent/) does not generally accept internal implementation descriptions or foundational formats expected to be standardized; so DISPATCH/academic review first, not a blind Independent submission. **No IETF submission exists.**
- **Anti-spam/content quality:** no fake authors/affiliations/citations, no citation rings, no mass awesome-list PRs, no doorway/keyword pages, no hidden AI-crawler instructions or prompt injection, no fake reviews/ratings, no self-created encyclopedia page, no scraped lists. Cite primary sources; verify every reference; correct publicly via the claim ledger and changelog. See [LAUNCH_MECHANICS.md](launch/LAUNCH_MECHANICS.md) §5.
- **Search/LLM mechanics:** canonical crawlable URLs → primary-source content → consistent entity naming (QAT / QAT Aegis / Sijill; avoid the Sijil collision) → structured data/sitemap/`llms.txt` → earned citations/backlinks → freshness → measurement (Search Console/Bing owner-only, GitHub Insights, DOI citations, manual LLM-answer sampling). `llms.txt` is a community convention ([llmstxt.org](https://llmstxt.org/)), not a guarantee; no ranking is promised or bought.

**No constellation node is created for appearance.** Empty repos, placeholder packages or duplicate sites are negative signal and will not be created.

---

## 7. Trust boundaries and known limits (short)

- **Trusted recorder/host:** F2 evidence assumes the host and Aegis process are not compromised; a compromised host can fabricate a consistent proof. No TEE/remote attestation; external anchors/witnesses are not shipped. Pin the ledger key out of band; without a pin the report is **self-consistent**, not identity.
- **Coverage:** file contents inside the trial copy only; metadata/modes/xattrs/ACLs/empty dirs/renames are not effects or not restored; excluded paths are invisible; NTFS ADS refused on Windows; no network/process/message/payment/computer-use effects.
- **Confinement:** Windows AppContainer + Job Object; Linux Landlock + seccomp (built in CI, runtime not verified on build host); no macOS backend; `--confine required` refuses where unavailable; unconfined runs do not verify as valid Aegis transactions; no per-syscall/network policy.
- **Commit:** optimistic, best-effort across files, not crash-atomic; Windows ancestor lock closes the reproduced junction swap; non-Windows commit race remains; timeout descendants/unprivileged Linux process-tree kill limits.
- **Interception:** only actions routed through Aegis (CLI/guard/adapter); the guard is not a firewall around the framework; unguarded tools and the agent's own shell are outside the trial. MCP proxy is a separate pre-action `tools/call` gate.
- **Human layer:** a signed Oracle decision proves a key signed a response bound to a request; not competence, independence, legal authority, quorum, SLA or insurance.
- **Composition:** post-hoc deterministic report; not signed proof, not live enforcement, no semantic composition.
- **Browser Lens:** companion verifier; integer cap ±2^53−1; rejects larger integers and says so; not a separate audit.
- **Supply chain:** no SLSA/Sigstore provenance for QAT releases; not bit-for-bit reproducible; SBOM partial (CycloneDX 1.5 Rust); upstream not merged; registries not published.
- **No external audit, independent verifier, benchmark comparison, design partner, customer or revenue.**

Full detail: [AEGIS_CLAIMS.md](AEGIS_CLAIMS.md), [THREAT_MODEL.md](THREAT_MODEL.md), [AEGIS.md](AEGIS.md) §6, [HERMETIC.md](HERMETIC.md), [red-team report](../research/08-aegis-redteam.md), [remediation](../research/08-aegis-redteam-remediation.md).

---

## 8. Verify it yourself

```powershell
# zero install: open the live Lens and use the tamper/forgery lab
# https://yousofalali.github.io/qat/aegis.html

# from the v2.6.0 source
git clone https://github.com/Yousofalali/qat.git && cd qat
git checkout v2.6.0
cargo run -p qat-cli -- aegis demo
cargo run -p qat-cli -- aegis verify examples/aegis-demo/allowed.aegis.json
cargo run -p qat-cli -- aegis-hud --once

# local evidence + adversarial labs
cargo test -p qat-aegis --locked
node tests/aegis_browser.mjs
node --test "tools/evidence/test/*"        # 56 tests; exact glob may vary
python bench/aegis-bench-v0/run.py --include-redteam --label local
python labs/aegis-attack-range/run_attack_range.py
```

(The exact test commands and counts are in [AEGIS_CLAIMS.md](AEGIS_CLAIMS.md), [bench README](../bench/aegis-bench-v0/README.md) and the attack-range raw results. Do not quote a count that you have not reproduced on your host; counts are platform/commit-scoped.)

**How to contribute**

- **Break it:** add a tamper case to `labs/aegis-attack-range`; report a verifier/spec disagreement; attack the Lens/CLI/bundle format within local fixtures; follow [SECURITY.md](../SECURITY.md) for vulnerabilities.
- **Answer the challenge:** submit a post-execution receipt that binds a WAG token hash or Agent Passport digest to observed effects per [WAG_PASSPORT_CHALLENGE.md](launch/WAG_PASSPORT_CHALLENGE.md); QAT's own C1 binding is **not implemented** in Aegis v0.
- **Build a second verifier:** use the [Aegis draft](specs/draft-almalkawi-qat-aegis-effect-receipts-00.md) and fixtures; publish parity/disagreements. This is the highest-value contribution.
- **Integrate:** add a tested guard/adapter recipe; do not claim official support until upstream review; see [INTEGRATIONS.md](INTEGRATIONS.md).
- **Critique the claims:** if a sentence in [AEGIS_CLAIMS.md](AEGIS_CLAIMS.md) is unsupported, open an issue; the ledger is supposed to lose arguments.
- **Design partner / reviewer:** [DESIGN_PARTNERS.md](launch/DESIGN_PARTNERS.md) and [ENTERPRISE_WEDGE.md](launch/ENTERPRISE_WEDGE.md); nothing is signed or paid yet.
- **Contribute code/docs:** [CONTRIBUTING.md](../CONTRIBUTING.md); [SECURITY.md](../SECURITY.md); [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md).

---

## 9. What would change this page

When any of these lands, update this page and the claim ledger — do not leave a stale ROADMAP label that reads like a claim:

- PR #83 merged upstream; canonical release, Pages, social preview, DOI.
- External audit / red-team report and independent verifier parity report.
- Signed release provenance (SLSA/Sigstore), SBOM per artefact, reproducible build.
- RFC 3161/SCITT anchor or witness testbed; key ceremony; persistent ledger.
- Typed effects beyond files; signed composition/live gate.
- AEGIS-Bench v1 with external entrants/evaluator; attack range independently reproduced.
- Registries (PyPI/npm/Action Marketplace/MCP/plugin) and framework adapters tested against real frameworks.
- Evidence-room pilots/design partners (only with written consent); no customer claims before real ones.

**Last honesty check:** this page lists what exists, what is in progress and what is not claimed. If any statement here is more generous than [AEGIS_CLAIMS.md](AEGIS_CLAIMS.md) or the raw results, the claim ledger and raw results win; fix this page.

---

## Sources (primary docs, accessed 2026-12-27)

- Framework/ecosystem: category table links above; [IETF DISPATCH](https://datatracker.ietf.org/wg/dispatch/about/); [SECDISPATCH (concluded)](https://datatracker.ietf.org/wg/secdispatch/about/); [RFC Editor Independent Submissions](https://www.rfc-editor.org/about/independent/); [SCITT RFC 9943](https://www.rfc-editor.org/rfc/rfc9943.html); [RFC 9942](https://www.rfc-editor.org/rfc/rfc9942.html); [RFC 3161](https://www.rfc-editor.org/rfc/rfc3161.html); [C2PA spec](https://spec.c2pa.org/specifications/specifications/2.2/specs/C2PA_Specification); [WAG `draft-carleton-workload-authz-grant-02`](https://datatracker.ietf.org/doc/draft-carleton-workload-authz-grant/) ([history](https://datatracker.ietf.org/doc/draft-carleton-workload-authz-grant/history/)); [Agent Passport `draft-le-agent-passport-03`](https://datatracker.ietf.org/doc/draft-le-agent-passport/); [NOA `draft-noa-scitt-ai-agent-receipt-01`](https://datatracker.ietf.org/doc/draft-noa-scitt-ai-agent-receipt/); [Agent Delegation Receipts](https://datatracker.ietf.org/doc/draft-nelson-agent-delegation-receipts/).
- Discovery: [sitemaps.org protocol](https://www.sitemaps.org/protocol.html); [IndexNow](https://www.indexnow.org/); [llmstxt.org](https://llmstxt.org/); [Schema.org SoftwareApplication](https://schema.org/SoftwareApplication); [Google software-app structured data](https://developers.google.com/search/docs/appearance/structured-data/software-app); [Schema.org Dataset](https://schema.org/Dataset).
- Supply chain: [SLSA v1.2](https://slsa.dev/spec/v1.2/); [in-toto](https://in-toto.io/); [Sigstore overview](https://docs.sigstore.dev/about/overview/); [PyPI Trusted Publishers](https://docs.pypi.org/trusted-publishers/); [npm provenance](https://docs.npmjs.com/generating-provenance-statements); [GitHub Marketplace publishing](https://docs.github.com/en/actions/how-tos/create-and-publish-actions/publish-in-github-marketplace).
- Internal: [AEGIS_CLAIMS.md](AEGIS_CLAIMS.md), [AEGIS.md](AEGIS.md), [AEGIS_ARCHITECTURE.md](AEGIS_ARCHITECTURE.md), [THREAT_MODEL.md](THREAT_MODEL.md), [PRIVACY.md](PRIVACY.md), [QAT_PROOF_SPEC.md](QAT_PROOF_SPEC.md), [AEGIS_HUD.md](AEGIS_HUD.md), [VERIFY_RECEIPT.md](VERIFY_RECEIPT.md), [INTEGRATIONS.md](INTEGRATIONS.md), [GITHUB_ACTION.md](GITHUB_ACTION.md), [HERMETIC.md](HERMETIC.md), [EVIDENCE_ROOM.md](EVIDENCE_ROOM.md), [RELEASE_EVIDENCE.md](RELEASE_EVIDENCE.md), [COMPOSITION.md](COMPOSITION.md), [PROBE.md](PROBE.md), [ORACLE.md](ORACLE.md), [STANDARDS.md](STANDARDS.md), [COMPARISON.md](COMPARISON.md), [AI_REDTEAM_EVIDENCE.md](AI_REDTEAM_EVIDENCE.md), [BATTLEFIELD.md](BATTLEFIELD.md), [research/14 — big-corp battlefield](../research/14-bigcorp-battlefield.md), [FRONTIER_STACK.md](FRONTIER_STACK.md), [bench README](../bench/aegis-bench-v0/README.md), [attack-range results](../labs/aegis-attack-range/results/attack-range-25.md), [red-team report](../research/08-aegis-redteam.md), [remediation](../research/08-aegis-redteam-remediation.md), [launch mechanics](launch/LAUNCH_MECHANICS.md), [enterprise wedge](launch/ENTERPRISE_WEDGE.md), [WAG + Agent Passport challenge](launch/WAG_PASSPORT_CHALLENGE.md), [UNTOUCHABLE_2027.md](launch/UNTOUCHABLE_2027.md).
- Token/authorization context: [RFC 9449 — DPoP](https://www.rfc-editor.org/rfc/rfc9449.html) (example of sender-constrained tokens; QAT does not ship DPoP, WAG or Agent Passport binding, or a cross-call authorization chain).
- **Correction note:** [FRONTIER_STACK.md](FRONTIER_STACK.md) §1.4/§8 predates the `docs/verify-receipt.html` page landing and still calls browser receipt verification "planned"; current status is in [VERIFY_RECEIPT.md](VERIFY_RECEIPT.md) and this page. [BATTLEFIELD.md](BATTLEFIELD.md) is the current research for WAG, Agent Passport, runtime controls and hosted audit; corrections with primary sources are welcome.
