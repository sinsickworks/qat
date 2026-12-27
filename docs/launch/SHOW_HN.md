# Show HN — exact drafts, rules, and objection replies

**Status:** draft for the authorised owner · 2026-12-27 · **not submitted.** No HN account was accessed or used. Nothing in this file has been posted. HN requires the post to be personally written by a human and forbids automated posting; use this as raw material for the owner's own words, not as text to paste.

**Companion:** [LAUNCH_MECHANICS.md](LAUNCH_MECHANICS.md) (§0.4 preflight, §6 runbook, §6.7 incidents). **Claims source of truth:** [AEGIS_CLAIMS.md](../AEGIS_CLAIMS.md).

**Preflight-gated facts.** This draft uses two numbers that must be re-verified at T−7: the **25-case attack range** (run record in tree at commit `a301b939`: 25 rejected, valid control accepted, all 14 checks exercised, exit 0; raw JSON/MD in `labs/aegis-attack-range/results/`; video at `docs/assets/aegis/attack-range/aegis-attack-range-25.mp4` — watch it and confirm no secrets; lab README/case matrix exists; add SRT/transcript or state on-screen text is the only captioning) and **AEGIS-Bench v0 11/11 local scenarios** (in tree at commit `4e57506`; raw results linked; self-measurement, not a competitor benchmark). If the attack-range README/media or claims-ledger row is not ready, remove that clause and the video reference; do not substitute another number. PR #83 is now merged at `d78ad1c`; canonical Pages are live and `verify-receipt` is hosted, so the copy below uses canonical links (see §2). Re-check the merge/Pages state at T−7.

---

## 1. URL choice and title

**What Show HN must be:** something people can try. The guidelines say: *"Show HN is for something you've made that other people can play with... things people can run on their computers... The project should be non-trivial... something you've worked on personally and which you're around to discuss... Please make it easy for users to try your thing out, ideally without barriers such as signups or emails... If your work isn't ready for users to try out, please don't do a Show HN."* ([Show HN guidelines](https://news.ycombinator.com/showhn.html)). The Live Lens is a zero-install, zero-signup way to try it; the repo is the code path.

| State at T0 | Submit URL | Why |
|---|---|---|
| **PR #83 merged at `d78ad1c`; canonical Pages live** (current) | `https://github.com/Yousofalali/qat` | Canonical repo; README has the quick start and links to the live Lens. Canonical Pages: `https://yousofalali.github.io/qat/aegis.html` (Lens) and `https://yousofalali.github.io/qat/verify-receipt.html`. First comment links the Lens and canonical repo. The current Windows release is [v2.6.0](https://github.com/Yousofalali/qat/releases/tag/v2.6.0). |

As of 2026-12-27 this is the actual state: PR #83 is merged, the canonical Pages are live, and `verify-receipt.html` is hosted there. Use canonical URLs only; there is no separate preview site to fall back to.

Do not submit a landing page only, a sign-up page, a newsletter, or a press release. Do not submit the whitepaper as a Show HN; it is reading material, not something to try (use a normal submission if there is a genuinely new written result).

**Titles (all ≤80 characters; HN caps titles at 80):**

| # | Title | Chars | Notes |
|---|---|---:|---|
| **1 (recommended)** | `Show HN: QAT Aegis – proof-of-effect receipts for agent actions` | 63 | Clear object; no hype; the "receipts" idea is the hook |
| 2 | `Show HN: QAT Aegis – recompute what an agent changed, offline` | 61 | Concrete benefit; "offline" is the differentiator |
| 3 | `Show HN: QAT Aegis – trial, diff, commit and prove file effects` | 63 | Most literal; says "file effects" honestly |
| 4 | `Show HN: QAT Aegis – a recomputable receipt for what an agent changed` | 69 | "Receipt" + recomputable; slightly longer |
| 5 | `Show HN: QAT Aegis – prove what an agent's action actually changed` | 66 | Good hook; "prove" is strong, bounded by body |
| 6 | `Show HN: QAT Aegis – proof-of-effect receipts for file-changing agents` | 70 | Narrower and accurate for v0; less catchy |

Use one. Do not add a number/adjective ("25 attacks!", "the only…"), uppercase or exclamation points; HN asks for the original title unless misleading/linkbait, and asks that gratuitous numbers be cropped ([newsguidelines](https://news.ycombinator.com/newsguidelines.html)). The owner may edit the title if HN's form rejects it or if it reads better in their voice; keep it ≤80 chars and factual. (HN's title limit is 80 characters; the submit page requires login, so the cap is observed from HN submissions/comments such as [this one](https://news.ycombinator.com/item?id=40673934).)

---

## 1.1 Launch copy options (use sparingly; scope them — revised 2026-12-27)

- **Tokens expire; receipts remain verifiable.** Logs and transcripts persist after token expiry, but they are generally vendor-/backend-hosted, unsigned records, not portable receipts. After the token, gateway and vendor are gone, can a third party recompute what changed?
- **Identity at the gate is not an execution record.** Runtime controls, identities, gateways and hosted logs/audit exist; what is rare in public documentation is an offline, portable, third-party-recomputable receipt of observed effects. *(Do not use "blindness inside the runtime", "zero post-execution proof" or "optional signatures + SIEM plumbing" as universal claims; see [BATTLEFIELD.md](../BATTLEFIELD.md).)*
- **WAG + Agent Passport are the authorization half. Show us the post-execution proof.** WAG = the IETF **Workload Authorization Grant** (`draft-carleton-workload-authz-grant-02`, WIMSE-adopted 2026-12-22; co-authors include engineers from Anthropic, OpenAI, Okta, Defakto and Ping Identity); Agent Passport = individual IETF draft `draft-le-agent-passport-03` (**not** an Okta product). Vendors also ship runtime controls and hosted audit/logs; "half a system" is about the evidence object. QAT ships only an **optional preview hash-only binding** in Aegis (receipt field `authorization`, schema `qat-aegis.authorization-binding/1`: `kind` `wag-token` or `agent-passport`, SHA-256 `digest`, optional unverified `action_id`/`issuer`; covered by receipt id, transaction node and Sijill proof; 14 checks unbound / 15 bound; strict verify flags `--require-auth-binding --expect-auth-kind --expect-auth-digest`). Token/passport validation, DPoP, nonce/expiry, issuer pinning and the full proposed `qat-authorization-binding/1` / receipt-v2 profile remain unimplemented, so C1 is **partial**, not met. This is an invitation to build/compare, not superiority. Challenge: [WAG_PASSPORT_CHALLENGE.md](WAG_PASSPORT_CHALLENGE.md).
- **Related receipt work exists; QAT is not first or only.** SCITT RFC 9943/9942, `draft-noa-scitt-ai-agent-receipt-01`, Agent Delegation Receipts and Agent Passport all cover receipt/authority objects. QAT's narrower object is recomputed observed **file** effects under a bounded trial/commit transaction, verified offline. "Receipt" is not the differentiator.
- **Do not** claim any named vendor lacks a receipt or has no runtime/audit; do not @-tag vendors; no mass contact. The challenge file has the rules and exact issue/PR drafts.

## 2. First comment (draft, 349 words — target 200–350; owner rewrites)

> **Owner:** rewrite this in your own words before posting. HN's guidelines say not to put generated text in HN posts and not to automate posting. Remove anything you cannot personally stand behind. PR #83 is merged at `d78ad1c`; canonical Pages are live. The version below uses canonical links (`https://github.com/Yousofalali/qat`, `https://github.com/Yousofalali/qat/pull/83`, `https://yousofalali.github.io/qat/aegis.html`); re-check them at T−7.

```text
I built QAT Aegis because identity at the gate is not an execution record. Short-lived tokens and gateways decide who may call; logs and transcripts persist afterwards, but they are generally hosted, unsigned records, not portable receipts. What is rare is an offline, portable, third-party-recomputable receipt of what the agent actually changed. Tokens expire; receipts remain verifiable. Receipts exist in other forms (SCITT, NOA, delegation, Agent Passport); Aegis adds recomputed file effects.

Aegis treats one command as an effect transaction: snapshot a workspace, run the command in a trial copy under OS confinement (Windows AppContainer + Job Object; Linux Landlock + seccomp), diff the real file effects, apply a declarative policy to those effects, optionally commit with optimistic preconditions and rollback, and seal the receipt, tree manifests and a signed Sijill proof into one bundle. qat aegis verify checks it offline; the browser Lens repeats the recomputation in WebCrypto and verifies the ledger in WASM. The verify-receipt page covers signed proofs and redacted projections and is hosted on canonical Pages: https://yousofalali.github.io/qat/verify-receipt.html.

New in this preview: the Aegis kernel and Lens; a 25-case tamper/forgery/replay range run against the real verifier (25 rejected, valid control accepted); composition over committed bundles; a composite GitHub Action; a Python guard and Node client; and AEGIS-Bench v0, a local self-measurement harness that passed 11/11 scenarios on one Windows host — not a competitor benchmark.

Try it with no install: https://yousofalali.github.io/qat/aegis.html. Or run qat aegis demo; the repo has the command and links to the Windows preview release.

What I am not claiming: not audited or production-ready. v0 observes file contents only; modes and metadata are not effects; the recorder/host is trusted; external timestamps, witnesses, TEE attestation, PQC, DPoP, WAG token validation and Agent Passport validation are not shipped (only an optional preview hash-only authorization binding is implemented; C1 is partial); Linux confinement was not runtime-verified on the build host; and no competitor comparison exists. An internal red team found four critical Windows issues in the first build; the original exploits now fail and the residual limits are published.

Most useful: attack the format, add a case the 25 missed, or build a second verifier. Claim ledger: https://github.com/Yousofalali/qat/blob/main/docs/AEGIS_CLAIMS.md. PR: https://github.com/Yousofalali/qat/pull/83 (merged at d78ad1c). Live Lens: https://yousofalali.github.io/qat/aegis.html.
```

**Merge is done (PR #83 at `d78ad1c`); optionally add, after the first paragraph or at the end:** "The canonical repo is https://github.com/Yousofalali/qat; canonical Pages are live at https://yousofalali.github.io/qat/. The current Windows x64 release is v2.6.0: https://github.com/Yousofalali/qat/releases/tag/v2.6.0." Do not claim a separate preview release exists.

**What this comment does that the title cannot:** names the gap, states the object, lists what is genuinely new, gives a zero-install path and a one-command path, states the limits before a critic does, and asks for a specific kind of review. It does not claim dominance, audit, production readiness, standards status, endorsement or customers.

**One-command verify (for the comment or first reply):**

```text
# Windows preview (from the extracted release folder)
qat.exe aegis demo --out .\aegis-demo
qat.exe aegis verify .\aegis-demo\allowed.aegis.json

# from source (canonical main)
git clone https://github.com/Yousofalali/qat.git && cd qat
cargo run -p qat-cli -- aegis demo
cargo run -p qat-cli -- aegis verify examples/aegis-demo/allowed.aegis.json
```

Without `--public-key`, the verify report is **self-consistent** (the embedded key signed it); say that plainly if asked. Pin a key out of band for an identity decision.

**Claims you may use in replies (verified on 2026-12-27):** Aegis **48** tests (22 unit + 15 integration + 11 composition; includes the optional preview hash-only authorization binding); Lens 40 checks; verify-receipt **22 tests passing** (10 core/Node + 12 headless browser; **hosted** at https://yousofalali.github.io/qat/verify-receipt.html); Oracle 47; Probe **36** (29 unit + 7 integration, re-run); evidence engine 56; proxy-http 5 end-to-end; CLI lib 137 with HUD 9 unit tests; Python guard 12 + 4 adapter/dispatcher tests; Node client 8 tests; attack range 25/25 rejected + valid control, 14/14 checks exercised (self-run at `a301b939`); AEGIS-Bench v0 11/11 local scenarios at `4e57506` (one Windows host, author-run; optional phases may skip); four critical Windows issues found/fixed; original exploits rerun and blocked; live Lens 15 checks on sample. **Do not add** a new number unless it is in [AEGIS_CLAIMS.md](../AEGIS_CLAIMS.md). (The attack-range row exists in the claim ledger; update it if the range changes.)

---

## 3. Follow-up comments for likely objections

Adapt in your voice. Keep replies short, concede what is true, and point to the artifact. Do not reply to every comment; prioritise technical ones; never argue about tone.

### "This is marketing fluff / another launch post"

> Fair. Skip the adjectives: here is the artifact and here is a known limit. Open the Lens and try to forge the receipt; or run `qat aegis demo` and change the expected checks. The raw red-team report includes four critical issues we found in our own first build and the residual risks we have not fixed. If it does not survive your test, I would rather hear that now.

### "Yet another security tool — the space is crowded"

> Most tools in this space decide before a call or record after it. Aegis is trying to make one specific object: a recomputable receipt of what a bounded action actually changed and whether the policy allowed it. It is not a guardrail, sandbox, scanner or observability platform. If that object is not useful in your stack, that is a useful negative result; if it is, the integration surface is small (CLI, MCP boundary, CI step, or a framework hook).

### "This is not SCITT / why not SCITT?"

> Agreed — the Sijill/Aegis draft is not SCITT work, and I do not claim SCITT conformance. SCITT (RFC 9943/9942) and COSE receipts are relevant as an eventual anchor/transport layer, and RFC 3161 for timestamps, but neither is shipped in Aegis v0. I got list feedback that the SCITT list is the wrong venue; the current IETF front door is DISPATCH (SECDISPATCH has concluded and merged into DISPATCH). That is a routing question, not a standards claim.

### "Windows-only?"

> The preview binaries are Windows x64. The Linux CLI is built and smoke-tested in CI, and the trial uses Landlock + seccomp, but I have not runtime-verified Linux confinement on the build host, so I do not claim it. There is no macOS backend; `--confine required` refuses there. Source build is the path on other platforms, and bundle verification itself is platform-independent. A Linux runtime verification and an independent verifier are on the list; neither is done.

### "Is this just an AI wrapper?"

> No model is in the decision path. The policy is deterministic, effects are content-hashed/diffed, and the verifier is Rust plus a browser WASM/WebCrypto check. There is no LLM judge and no cloud. Like most projects now, I used AI coding assistants during development; that does not change what the verifier recomputes. The agent can be an LLM; QAT is not.

### "No audit / self-run benchmark — why should I trust it?"

> You shouldn't trust it as audited, because it isn't. There is no external audit and no independent reproduction. We published an internal red team that broke our first build (four critical Windows issues), the fixes, the exploit scripts that now fail, and the residual limits. AEGIS-Bench v0 is a self-measurement harness, not a competitive benchmark. External review and an independent verifier are the next credibility steps; until then, treat it as a research preview.

### "25/25 tamper cases is rigged / self-run"

> It is self-run, and it is not evidence of security. It is a regression/challenge range: 25 defined tamper/forgery/replay mutations against the real verifier, with a valid control that still verifies. The case list and raw output are public. It does not cover the whole attack surface and does not compare against any other tool. If you can add a 26th case that verifies while hiding or inventing an effect, that is exactly the review I want.

### "A hash chain/log already does this"

> A log can say what the recorder wrote. The claim here is narrower and different: recompute a before/after tree diff, the policy verdict on those effects, and the commit state from a portable bundle, and reject a mutation at the named check. That still trusts the recorder and the host; external anchors/witnesses are not shipped, and key pinning is identity, not trust. If a log with those properties is enough for your use case, use it.

### "The recorder is trusted, so what does this prove?"

> Correct — F2 assumes the host and Aegis process are not compromised. A compromised host can fabricate a consistent proof. F3 (RFC 3161/SCITT/witness anchoring) and TEE attestation are planned, not shipped. What F2 buys today is a recomputable effect receipt under a stated trust boundary; that is why the threat model is linked in the docs and why I am not calling it a security boundary.

### "Files only? Agents send email, call APIs, move money"

> Correct: v0 observes file-content effects inside the trial copy. Modes/metadata are not effects, and network calls, messages, payments and screen actions are not covered as typed effects. A typed effect algebra and adapters are future work. Don't use v0 for those cases; pair it with a gateway/sandbox for the rest.

### "Is it production-ready / safe to run?"

> No. It is a hardened research preview, not a production boundary. Use a VM/container for hard isolation. The Windows commit path closes the reproduced junction/ancestor race, but metadata, the trusted recorder, and the non-Windows commit race remain open; the threat model lists them.

### "What about [competitor X]?" / "X already does this"

> Possibly — I have not run a comparison, so I can't say. If X gives you a recomputable effect receipt with offline verification, use it. The object I'm testing is effect diff + policy + commit state + recomputation; if that already exists in X, point me to its receipt format and I'll add it to the comparison. A head-to-head needs an agreed, pre-registered workload, not a demo contest.

### "What about WAG + Agent Passport? Doesn't that cover it?"

> WAG is the IETF **Workload Authorization Grant** (`draft-carleton-workload-authz-grant-02`, WIMSE-adopted 2026-12-22; co-authors include engineers from Anthropic, OpenAI, Okta, Defakto and Ping Identity); **Agent Passport** is the individual draft `draft-le-agent-passport-03` (not an Okta product). They are the authorization/identity half: they answer who may call, under which workload/build/delegation. Neither is post-execution proof. Vendors also ship runtime controls and hosted audit/logs; logs remain after token expiry, but they are hosted records, not portable receipts. QAT's ask is narrower: an offline, third-party-recomputable receipt of observed effects bound to the WAG token hash or Agent Passport digest. QAT has an optional preview hash-only binding in Aegis (kind + SHA-256 digest, signed into the receipt; strict verify flags), but no token/passport validation, DPoP, nonce/expiry, issuer pinning or full profile, so C1 is **partial**, not met; the challenge is an invitation to compare, not a claim about any vendor. Rules: [WAG_PASSPORT_CHALLENGE.md](WAG_PASSPORT_CHALLENGE.md). No @-tags, no mass contact.

### "Identity at the gate is not an execution record — isn't that just marketing?"

> Fair challenge. Runtime controls and hosted audit/logs exist; vendors are not blind. The narrower claim is about the evidence object: a hosted log export is not a portable receipt a stranger can recompute offline without the vendor, token or gateway. On the QAT-mediated path, we record each `tools/call` decision — allow and deny — as a signed `observed` ledger node (raw arguments as BLAKE3+SHA-256 digests) in a hash-chained, parent-linked Merkle-DAG; `qat proof verify` checks it offline and `qat-verify-wasm` verifies the ledger in WASM. `qat proof redact` adds `qat.redacted-proof/1` salted per-field commitments (unsigned, not encryption). What that does **not** cover: unproxied tools, the agent's own shell, syscalls or network/process effects. No TEE, PQC, DPoP, token/passport validation, full WAG/Agent-Passport binding or cross-call chain is shipped; only an optional preview hash-only authorization binding is implemented. It is a category contrast and a spec direction, not a claim that every tool call is covered.

### "Aren't there already receipt standards — SCITT, NOA action receipts, delegation receipts?"

> Yes. SCITT RFC 9943/9942 define transparency-service receipts; `draft-noa-scitt-ai-agent-receipt-01` records what the governed boundary observed and explicitly does not claim a physical effect; Agent Delegation Receipts cover pre-execution authority; Agent Passport covers identity/build/delegation. QAT is not first or only. Our narrower claim is recomputed observed **file** effects — before/after roots, diff, policy, commit — under a bounded trial/commit transaction, verified offline; only an optional preview hash-only WAG/Agent-Passport digest binding is implemented, so C1 is partial (no token/passport validation, DPoP, nonce/expiry, issuer pinning or full profile). "Receipt" is not the differentiator.

### "Why was this on a separate fork? Why isn't this upstream / merged?"

> There is no separate preview repository now: the canonical repo is Yousofalali/qat. PR #83 was merged into main at `d78ad1c`, canonical Pages are live (Lens, verify-receipt, whitepaper, attack range), and v2.6.0 is the current canonical release. The profile PR is merged too, and the project is still a research preview. If you are a maintainer/reviewer, issues/PRs on the canonical repo are the place to push back.

### "Is this open source / licensed?"

> Code is Apache-2.0, with the repository's existing GPL-2.0-only carve-out for the eBPF program and brand assets excluded from the code licence. Third-party notices and provenance are in the repo. The preview release is a pre-release; the production v2.5.0 release is separate.

### "Why no benchmark against [X]?"

> Because a rigged benchmark is worse than none. AEGIS-Bench v0 is a self-measurement harness; there is no competitor comparison, no independent evaluator and no external reproduction. The next step is a pre-registered protocol with external entrants and an independent verifier; until then, no "better than" claim. If you want to enter a tool or help design the protocol, that is useful.

### "Did AI write this?"

> The comment is written by me, as HN requires; AI tools helped with research, drafting and code. I am responsible for every claim, and the claim ledger is the source of truth. Runtime behaviour is deterministic Rust/WASM/WebCrypto, not an LLM.

### "What do you want from HN?"

> Hostile technical review: attack the evidence format, try to break the 25-case range with a new case, build a second verifier, or tell me the object is useless for your stack. I am not asking for upvotes; if it isn't interesting, flag it and move on. Design-partner conversations are welcome after the technical review, not instead of it.

---

## 4. HN rules, timing and mechanics (as of 2026-12-27)

**Show HN requirements (primary source):** [Show HN Guidelines](https://news.ycombinator.com/showhn.html)

- Something you've made that people can play with; things people can run on their computers; not blog posts, sign-up pages, newsletters, lists, or reading material.
- Non-trivial, personally worked on, and the author is around to discuss.
- Make it easy to try, ideally without sign-ups or emails.
- New features/upgrades ("Foo 1.3.1 is out") generally aren't substantive enough; a major overhaul is probably okay. This is a major preview (new kernel + Lens + attack range + bench + Action/SDK/plugin), so frame it as the Aegis preview, not "v2.5.1 is out".
- No asking friends to upvote or comment. Don't post landing pages or fundraisers.

**General rules (primary source):** [Hacker News Guidelines](https://news.ycombinator.com/newsguidelines.html)

- Don't put generated text in HN posts; write it yourself; don't automate posting.
- Don't use HN primarily for promotion; it's okay to post your own stuff part of the time, but the primary use should be curiosity.
- Don't do things to make titles stand out (uppercase, exclamation points, "how great an article is").
- Don't solicit upvotes, comments or submissions; HN penalises/bans rings ([FAQ](https://news.ycombinator.com/newsfaq.html)).
- Submit the original source; don't editorialize; avoid gratuitous numbers and number+adjective titles; don't delete and repost.
- Be kind in comments; don't be snarky; reply to the argument, not the person; no shallow dismissals; no sneering; no "you're doing it wrong".

**When to post (hypothesis, not a rule):** Tuesday 2027-01-05 or Wednesday 2027-01-06, **09:00–10:00 US Eastern** (14:00–15:00 UTC; 17:00–18:00 Aqaba), in sync with the X thread (see [LAUNCH_MECHANICS.md](LAUNCH_MECHANICS.md) §6.2). HN publishes no best-time rule; ranking includes points, time, flags, anti-abuse and moderator action ([FAQ](https://news.ycombinator.com/newsfaq.html)). Weekday US morning is a reasonable hypothesis; be present for 2–3 hours; avoid weekends/holidays (and Jan 1–2). If anything in preflight is red, **slip the date**.

**Mechanics**

- Account: owner's HN account, one account, 2FA, established history — do not create a throwaway or a second account. If the account can't submit, do not use socks.
- Submit as a story with a URL; title begins with `Show HN`; the first comment is posted by the owner immediately after submission.
- No vote request anywhere (not in the post, X, LinkedIn, email, Slack, Discord, group chats, or DMs). Do not share the HN link and ask people to "take a look" if the subtext is voting; do not coordinate comments. HN's anti-abuse software detects rings; penalties/ban are real.
- No bots, no cross-account interaction, no buying votes/stars, no engagement pods.
- Do not edit the title/URL after posting except to fix an error; do not delete and repost to chase a better slot.
- If flagged or killed: accept it; do not organise counter-votes; if there is a genuine mistake, email the HN moderators through the address on the site; do not encourage people to vouch/upvote.
- HN is text-only: put the live Lens link, the one-command verify and the video link in the first comment/replies. HN does not embed X video.
- Avoid linking a shortener; use direct URLs. Use the canonical repo and canonical Pages; note PR #83 is merged at `d78ad1c` and v2.6.0 is the current canonical release.

**HN comment formatting:** plain text; code blocks via indentation (two spaces) if needed; links auto-link. Our first-comment draft removes Markdown backticks for this reason.

---

## 5. If the thread goes well / badly

**Well:** keep replying for 2–3 hours; convert the top 3 technical questions into issues/test cases; publish a T+1 note only if something changed; log independent reproduction attempts; do not celebrate points; do not repost to other communities with "please upvote". Move design-partner conversations off-thread (email) with consent.

**Badly:** read the strongest criticism; if it's right, fix and publish within 24h; if it's wrong, correct once with evidence and move on; don't argue tone; don't blame HN; don't ask friends for help; don't create new accounts. If the top comment is a fatal claim error (e.g., 25/25 not reproducible), pause the X follow-ups, correct the claim ledger, and post a correction in the thread. Corrections are more credible than a perfect launch.

**What we will not do:** astroturf, vote rings, sockpuppets, fake users, fake reviews, competitor mockery, personal attacks, "the repo is a joke" narratives, DM spam, or unverified claims. If someone is hostile, do not escalate; if it's harassment, report to the platform and preserve evidence.

**Logging:** record HN item URL, time, points at 1h/3h/24h/7d, comment count, substantive comments (with usernames/links), objection categories, claims corrected, issues/PRs filed, independent reproduction attempts, design-partner leads. Use the metrics sheet from [LAUNCH_MECHANICS.md](LAUNCH_MECHANICS.md) §6.5.

---

## 6. Sources

- [Show HN Guidelines](https://news.ycombinator.com/showhn.html) — accessed 2026-12-27.
- [Hacker News Guidelines](https://news.ycombinator.com/newsguidelines.html) — accessed 2026-12-27.
- [Hacker News FAQ](https://news.ycombinator.com/newsfaq.html) — accessed 2026-12-27.
- HN title limit 80 characters: observed on HN submissions/comments, e.g. [item 40673934](https://news.ycombinator.com/item?id=40673934), [item 5634510](https://news.ycombinator.com/item?id=5634510); the submit form requires login.
- Internal: [AEGIS_CLAIMS.md](../AEGIS_CLAIMS.md), [AEGIS.md](../AEGIS.md), [THREAT_MODEL.md](../THREAT_MODEL.md), [BATTLEFIELD.md](../BATTLEFIELD.md), [research/14 — big-corp battlefield](../../research/14-bigcorp-battlefield.md), [VERIFY_RECEIPT.md](../VERIFY_RECEIPT.md), [AEGIS-BENCH local results](../../bench/aegis-bench-v0/results/AEGIS-BENCH-local-2026-12-27.md), [red-team report](../../research/08-aegis-redteam.md), [remediation](../../research/08-aegis-redteam-remediation.md), [specs README](../specs/README.md), [EMAIL_FEEDBACK.md](../EMAIL_FEEDBACK.md), [VISIBILITY_AUDIT.md](../VISIBILITY_AUDIT.md), [LAUNCH_MECHANICS.md](LAUNCH_MECHANICS.md), [WAG_PASSPORT_CHALLENGE.md](WAG_PASSPORT_CHALLENGE.md).
- WAG / Agent Passport / related receipts: [WAG draft](https://datatracker.ietf.org/doc/draft-carleton-workload-authz-grant/) · [Agent Passport draft](https://datatracker.ietf.org/doc/draft-le-agent-passport/) · [NOA action receipts](https://datatracker.ietf.org/doc/draft-noa-scitt-ai-agent-receipt/) · [Agent Delegation Receipts](https://datatracker.ietf.org/doc/draft-nelson-agent-delegation-receipts/).
- IETF routing: [DISPATCH](https://datatracker.ietf.org/wg/dispatch/about/), [SECDISPATCH (concluded)](https://datatracker.ietf.org/wg/secdispatch/about/), [SCITT RFC 9943](https://www.rfc-editor.org/rfc/rfc9943.html), [RFC 9942](https://www.rfc-editor.org/rfc/rfc9942.html), [RFC 3161](https://www.rfc-editor.org/rfc/rfc3161.html).
