# Yousof Almalkawi

**Co-founder & Chief Agentic Systems Architect at [STEADYWORK](https://steadywrk.app/)** · Aqaba, Jordan

I build the layer that makes autonomous systems accountable: **authority, containment, observed effects, settlement and proof**. My work spans low-level systems, Rust/C++/Python, deterministic policy, evidence formats, Vulkan/GPU emulation, and shipping software in the open.

**Intent is a claim. Effect is evidence.** · **Built in Aqaba. Shared with the world.**

## What I am building now

### [QAT — the proof-of-effect layer for AI agents](https://github.com/Yousofalali/qat)

QAT turns a consequential agent action into an **effect transaction**:

```
bounded trial → real-effect diff → policy verdict → commit/rollback → signed proof → human finality
```

The Rust workspace already contains a signed Agent Flight Recorder, default-deny capability scopes, an MCP firewall, OS confinement (Windows AppContainer/Job Object, Linux Landlock/seccomp), deterministic policy, replay and offline `.qat-proof` bundles. The new **QAT Aegis** layer adds proof-of-effect receipts and a browser Lens that recomputes the evidence; **QAT Oracle** adds signed human escalation; **QAT Probe** adds deterministic MCP proof-of-finding.

<p align="center">
  <a href="https://yousofalali.github.io/qat/aegis.html"><img src="https://raw.githubusercontent.com/Yousofalali/qat/main/docs/assets/aegis/aegis-tour.gif" width="860" alt="Animated tour of the QAT Aegis Proof Theatre: the thesis, effect timeline, tampered twin rejection and forgery lab" /></a>
</p>

**Three weapons, one witness:**

- **Aegis** — bounded trial → real-effect diff → policy verdict → commit/rollback → signed proof a stranger can recompute.
- **Probe** — deterministic MCP proof-of-finding with a canary-effect oracle, minimization, redaction and signed PoF.
- **Oracle** — `human.escalate_signed` over MCP: a named operator’s Ed25519 decision bound to one exact action, risk tier and expiry.
- **Lens** — the browser Proof Theatre that replays the evidence and invites you to forge it.

**Start here:** `qat aegis demo` · [White paper](https://github.com/Yousofalali/qat/blob/main/docs/whitepaper.html) · [Overview](https://github.com/Yousofalali/qat/blob/main/docs/aegis-overview.html) · [Attack range + split-screen video](https://yousofalali.github.io/qat/aegis-attack-range.html) · [Drop-any-receipt verifier](https://yousofalali.github.io/qat/verify-receipt.html) · [Claude Code live proof](https://github.com/Yousofalali/qat/blob/main/docs/CLAUDE_CODE_LIVE_PROOF.md) · [Aegis HUD](https://github.com/Yousofalali/qat/blob/main/docs/AEGIS_HUD.md) · [AEGIS-Bench v0](https://github.com/Yousofalali/qat/blob/main/bench/aegis-bench-v0/README.md) · [Integrations](https://github.com/Yousofalali/qat/blob/main/docs/INTEGRATIONS.md) · [Architecture](https://github.com/Yousofalali/qat/blob/main/docs/AEGIS_ARCHITECTURE.md) · [Claim ledger](https://github.com/Yousofalali/qat/blob/main/docs/AEGIS_CLAIMS.md) · [Browser Lens](https://github.com/Yousofalali/qat/blob/main/docs/aegis.html) · [Install](https://github.com/Yousofalali/qat/blob/main/docs/INSTALL.md)

**Review the preview:** [QAT PR #83 — Aegis proof-of-effect, Lens, Probe, Oracle and evidence engine](https://github.com/Yousofalali/qat/pull/83).

**Live demo (no install, nothing uploaded):** [Watch the trial. Then check the proof. — QAT Proof Theatre](https://yousofalali.github.io/qat/aegis.html).

**Windows x64 release:** [QAT v2.6.0](https://github.com/Yousofalali/qat/releases/tag/v2.6.0) (`qat-v2.6.0-windows-x64.zip` and `SHA256SUMS.txt`; portable CLI + HUD, with an installer).

The research behind the next step is public too: [Pliny the Liberator, BT6 and the Fable 5 evidence dispute](https://github.com/Yousofalali/qat/blob/main/research/11-pliny-liberation.md), and the [design brief for Trust Receipts for AI red-team claims](https://github.com/Yousofalali/qat/blob/main/docs/AI_REDTEAM_EVIDENCE.md). The first build’s adversarial review found four critical Windows issues; all four reproduced exploits are blocked in the current tree, and the [remediation and residual risks](https://github.com/Yousofalali/qat/blob/main/research/08-aegis-redteam-remediation.md) are published.

If you run agents in production, I want to hear how you would attack this. If it cannot survive your red team, the claim is not ready.

### [Guarana](https://github.com/Yousofalali/guarana)

An open-source Nintendo Switch 2 emulator tuned for integrated GPUs and handhelds. C++ emulator systems, Vulkan rendering, frame pacing, shader pipelines and performance investigation. Built on the Lichii emulator lineage; see the README for history and attribution.

**Explore:** [Project site and downloads](https://yousofalali.github.io/guarana/) · [Source](https://github.com/Yousofalali/guarana)

### [Proteus](https://github.com/Yousofalali/proteus)

An experimental Windows terminal in Rust that journals sessions, observes child processes, supports undoable commands and exposes real terminal sessions to MCP agents. An observability tool, not a command sandbox.

**Explore:** [README and demos](https://github.com/Yousofalali/proteus#readme) · [Releases](https://github.com/Yousofalali/proteus/releases)

## The idea behind the work

The agent economy has gateways that decide **before** an action and logs that describe it **afterwards**. Neither proves what changed. A gateway plus an identity passport gives you call-time permission — half a system. The missing half is the **effect transaction**: a portable, offline-verifiable record that binds authority, isolation, observed effects, a policy verdict, settlement and a named human decision where one is needed. A short-lived token expires; the receipt remains verifiable.

That is what QAT Aegis is for. The long version is in [the architecture](https://github.com/Yousofalali/qat/blob/main/docs/AEGIS_ARCHITECTURE.md).

## What I work on

- **Agent systems and security architecture** — capability scopes, deterministic allow/deny/review decisions, MCP integration, sandboxed trials, effect policy, signed evidence, offline verification.
- **Systems software** — Rust and C++ applications, multi-crate architecture, low-level process and filesystem work, local-first data, cross-platform packaging.
- **Evidence and trust tooling** — signed Merkle-DAG records, replay, canonicalization, proof bundles, selective disclosure, explicit trust boundaries.
- **GPU and performance engineering** — Vulkan rendering, wgpu, frame pacing, shader/pipeline work, integrated-GPU optimization.
- **Developer experience and delivery** — Python tooling, WebAssembly, release automation, installers, reproducible tests, technical docs.
- **Product architecture** — taking a hard technical problem from system design to usable software, measured behavior and an honest boundary.

**Core stack:** Rust · C++ · Python · JavaScript/TypeScript · WebAssembly · Vulkan · wgpu · SQLite · MCP · GitHub Actions

## How I work

I prefer measurable results to impressive-sounding claims. In QAT, Guarana and Proteus, performance and security statements are tied to documented methods, testable behavior and explicit limitations. I publish the source and the failures, and I welcome focused issues and adversarial review.

**Currently looking for:**

- gateway/harness and agent-manager design partners for QAT Aegis;
- safety, cryptography and red-team reviewers for the effect-receipt format;
- insurers, brokers and auditors who need recourse-grade evidence for agent actions;
- contributors for independent verifiers, effect adapters and benchmarks.

## Connect

- **STEADYWORK:** [steadywrk.app](https://steadywrk.app/)
- **Profile and contact:** [steadywrk.app/yousof](https://steadywrk.app/yousof)
- **GitHub:** [QAT](https://github.com/Yousofalali/qat) · [Guarana](https://github.com/Yousofalali/guarana) · [Proteus](https://github.com/Yousofalali/proteus)
- **Press/research:** hello@steadywrk.app
