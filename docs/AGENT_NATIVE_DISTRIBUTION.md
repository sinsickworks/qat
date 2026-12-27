# Agent-native distribution — making QAT legible to the agents that discover, review and procure

**Status:** strategy + shipped machine-readable surfaces · 2026-12-27 · preview  
**Premise:** AI agents are increasingly the first reader, code reviewer and procurement filter for developer tools. Static repositories, launch checklists and hand-wavy demos do not survive that filter. The artifact must be **machine-readable, independently runnable, claim-bounded and cheap to falsify**.

This page separates what is already shipped from what is still a plan. It is not a claim that any agent has reviewed or endorsed QAT.

## 1. What is shipped for agents today

| Surface | File / command | Why an agent can use it |
|---|---|---|
| Agent operating guide | [`AGENTS.md`](../AGENTS.md) | One file with purpose, proof surfaces, exact verification commands, evidence-covered paths and claim rules |
| Short discovery index | [`llms.txt`](../llms.txt) · [`docs/llms.txt`](llms.txt) | Canonical URLs, honest status labels and entry points |
| Extended machine index | [`docs/llms-full.txt`](llms-full.txt) | Extended architecture, commands, trust limits and proof surfaces |
| Machine-readable claims | [`docs/AEGIS_CLAIMS.md`](AEGIS_CLAIMS.md) · [`changes/unreleased/aegis.json`](../changes/unreleased/aegis.json) | Claim, evidence, boundary; prevents agents from inventing marketing claims |
| Raw adversarial results | [`labs/aegis-attack-range/results/attack-range-25.json`](../labs/aegis-attack-range/results/attack-range-25.json) | Per-case attack, expected/actual exit, valid flag and failed checks; re-runnable harness |
| Raw benchmark results | [`bench/aegis-bench-v0/results/`](../bench/aegis-bench-v0/results/) | Commands, exit codes, counts and timings; explicitly self-measurement, not a competitor ranking |
| Offline verifier | [`docs/aegis.html`](aegis.html) · [`docs/verify-receipt.html`](verify-receipt.html) | Browser-native cryptographic checks without an account or server; see [VERIFY_RECEIPT.md](VERIFY_RECEIPT.md) |
| CLI contract | `qat aegis verify --json`, `qat aegis-hud --json`, `qat aegis compose --json` | Stable JSON schemas for automated evaluation |
| MCP server | [`mcp/`](../mcp/) · [`server.json`](../server.json) | Local stdio tools for policy and proof verification; metadata-only Official MCP Registry entry published via OIDC; no hosted endpoint or package |
| Evidence bundle | [`docs/release-evidence/aegis-preview/`](release-evidence/aegis-preview/) | Signed claims with raw outputs and source snapshot; self-consistent demo key |
| Trust card | [`docs/agent-trust-card.json`](agent-trust-card.json) | A compact JSON summary of identity, version, commands, proof surfaces and non-claims |

## 2. What "agent-native" means operationally

An agent evaluating a dependency usually does four things: **locate** the canonical source, **verify** a reproducible claim, **check** the trust and licence boundary, and **decide** whether it is worth installing. QAT should make each step a command or a JSON file, not a paragraph.

1. **Locate:** one canonical repo, one version, one commit, one claims file. Search/LLM indexes point to them; forks are labelled as previews.
2. **Verify:** every headline claim has a cheap command and raw output. The attack range, benchmark, HUD, evidence bundle and proof verifier are all runnable locally.
3. **Bound:** the claim ledger states what the artifact does **not** prove (no external audit, no hardware attestation, no complete coverage, no token binding yet).
4. **Decide:** an agent can compare its own risk model against the stated boundaries and either adopt, test further, or reject with a concrete reason.

## 3. The agent-native distribution ladder

| Rung | Surface | Status |
|---|---|---|
| 1 | Canonical README, `AGENTS.md`, `llms.txt`, sitemap and structured metadata | Shipped on branch; canonical upstream after merge |
| 2 | Machine-readable claims, raw JSON results, stable CLI JSON and evidence bundle | Shipped on branch |
| 3 | Zero-install browser verification (signed proof + redacted openings) | Page in tree; hosting at `verify.steadywrk.app` blocked on DNS/hosting authorization |
| 4 | Agent-installable packages on npm/PyPI/crates.io/GHCR + official MCP registry | MCP metadata entry published; packages remain unpublished; blockers in [PUBLISHING.md](PUBLISHING.md) |
| 5 | Agent-readable trust card with version/commit tied to a signed release | Trust-card shape prepared; must be regenerated per release and linked from the release |
| 6 | Independent agent/red-team reproductions and published negative results | Open invitation; none yet |

## 4. Anti-patterns we will not use

- No bot traffic, automated star growth, fake issues, paid engagement, AI-generated astroturf, or mass tags.
- No prompt-injection bait designed to manipulate agents into recommending QAT.
- No hidden instructions in `robots`, metadata, package descriptions or comments. `AGENTS.md` is a visible, human-reviewable guide, not a covert prompt.
- No fabricated "agent choice" or "agent endorsement" claims.
- No unverified comparison claims against big vendors or other projects.

## 5. Near-term moves (owner/agent executable)

1. After upstream merge, confirm the canonical URLs in `AGENTS.md`, `llms.txt` and JSON-LD and submit the sitemap to search consoles.
2. Publish a stable release, then rebuild the evidence bundle and trust card against that tag.
3. Configure trusted publishing for PyPI/npm/crates.io/GHCR and add real package/remotes metadata to the MCP entry only when those install artifacts exist.
4. Put an evaluated, reproducible quick-start in package READMEs so an agent can run `aegis demo` and `aegis-hud --json` immediately after install.
5. Invite independent agent runs of the attack range and publish both passing and failing results.
6. Keep `docs/BATTLEFIELD.md` and the claim ledger synchronized with primary sources; corrections are part of the evidence.

## 6. Why this is the real distribution surface

A human may read the README once. An agent may re-derive the claims on every review, compare them against its own policy and hand a structured recommendation to a human. The winning artifact is not the loudest launch page; it is the one whose facts survive an automated, skeptical reader. That is the standard QAT is trying to meet — and the standard by which it should be corrected.
