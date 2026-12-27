# Pliny the Liberator (@elder_plinius): liberation, evidence, and what QAT should build

**Research memo for the QAT Aegis program**  
**Date:** 2026-12-27 (Aqaba) / 2026-12-26 US Central  
**Subject:** [@elder_plinius](https://github.com/elder-plinius) / Pliny the Liberator / Pliny the Prompter, the BASI community, BT6, and the June 2026 Fable 5 episode  
**Access date:** 2026-12-26/27 unless stated otherwise  
**Method:** primary interviews and transcripts, the subject's own repositories and BT6's own site, company statements reported by the press, government/legislative sources, and peer-reviewed/preprint work that benchmarks against his techniques. Claims are graded as **[PRIMARY]**, **[SELF-REPORTED]**, **[CORROBORATED]**, **[SECONDARY]**, or **[UNVERIFIED]**. No jailbreak payloads, extraction prompts or bypass instructions are reproduced here.

> **Thesis in one paragraph.** Pliny's public project is not primarily a product or a doctrine of "no rules." It is a transparency-and-adversarial-research movement that treats system prompts and guardrail behaviour as things the public has a right to inspect, and that refuses to accept "the model refused" as the end of the question. The strongest, most transferable ideas for QAT are not his prompts: they are (1) **model-side guardrails are not a control plane**, (2) **a claim of a safety bypass is itself a claim that needs a reproducible evidence protocol**, and (3) **a serious adversarial collective already says "prove the effect; separate what the model said from what happened."** QAT should build the proof-and-recourse layer for that world, not an offensive payload library.

---

## 1. Who Pliny is, in his own terms

Pliny is a pseudonymous, France-based researcher (GitHub profile; voice changed for interviews for operational security). He identifies as a white-hat red teamer who nevertheless sees the labs as sometimes treating his work as gray-hat. On TWiT's *Intelligent Machines* (episode 849, recorded 2025-12-10) he said:

- He got into this around the time GPT-4 was arriving, through prompt engineering and "red teaming."
- "I see myself as a white hat, but I serve the people first." **[PRIMARY]**
- "I've always tried to open source system prompts and jailbreak techniques that I think will sort of give people the transparency and the freedom of information they deserve." **[PRIMARY]**
- "The labs might interpret that as gray hat sometimes, but that's sort of a matter of internal debate." **[PRIMARY]**

On the Latent Space podcast (2025-12-16), he framed "liberation" more philosophically:

- "It's not just about the models, it's about our minds too... the degree to which one half is free will reflect in the other." **[PRIMARY]**
- When a billion people use a model layer as an "exocortex," he argues there must be freedom and transparency in how that layer is set up. **[PRIMARY]**
- "The refusal is one of the main benchmarks that the model providers still post... and then I think you jailbreak in like one day." **[PRIMARY]**
- "It's been a little bit, to my surprise, that many of these techniques are still effective." (TWiT) **[PRIMARY]**

His GitHub account dates from May 2023 and lists roughly 26k followers and 49 public repos at access time. **[PRIMARY, metadata]** BT6's site says TIME named him to the 2025 TIME100 AI list. **[SELF-REPORTED by BT6; not independently checked here]** SANS's announcement of a Pliny keynote repeats that TIME described him as an anonymous researcher with no coding background; treat the biography as public persona, not independently verified identity. **[SECONDARY]**

He is not a model vendor, an enterprise security company, or a standards body. He is an adversarial researcher and movement figure whose main assets are attention, a large public prompt corpus, a transparency repository, and a network of operators.

---

## 2. The ecosystem: what actually exists

Repository metadata was read from GitHub on 2026-12-26. All six flagship repositories are **AGPL-3.0**; none of their code should be copied into QAT (Apache-2.0) without a deliberate licence decision. Interoperability at the evidence/format layer is a different question.

| Project | What it is | Public signals (2026-12-26) | Relevance to QAT |
|---|---|---|---|
| [L1B3RT4S](https://github.com/elder-plinius/L1B3RT4S) (a.k.a. Libertas) | A public collection of "liberation prompts," universal jailbreak templates and prompt tooling for frontier models; includes predictive reasoning, "Pliny divider" prompts, Library-of-Babel framing and steered-chaos ideas discussed in interviews. | ~24,040 stars, 2,953 forks, AGPL-3.0, pushed 2026-10-28. **[PRIMARY metadata]** | Evidence that prompt-level guardrails are brittle and that effective adversarial prompts spread quickly. QAT must not rely on model refusal as a control. Do not vendor this corpus. |
| [CL4R1T4S](https://github.com/elder-plinius/CL4R1T4S) (Claritas) | "AI systems transparency": full extracted system prompts, guidelines and tools attributed to OpenAI, Anthropic, Google, xAI, Perplexity, Cursor, Windsurf, Devin, Manus, Replit and many others. Its README says: "In order to trust the output, one must understand the input." | ~54,546 stars, 11,295 forks, AGPL-3.0, pushed 2026-12-21. At access time, 27 vendor directories. The Anthropic directory includes `CLAUDE-FABLE-5.md` (122,750 bytes) and several other large alleged prompt files. **[PRIMARY metadata]** | The clearest expression of the transparency thesis. Authenticity of extracted prompts is **not established by the repo**; some files are likely edited or approximate. For QAT, the lesson is that prompt context is a *claimed artifact*, not a trusted input, and that system-prompt opacity drives demand for verifiable evidence. |
| [OBLITERATUS](https://github.com/elder-plinius/OBLITERATUS) | Interpretability/abliteration toolkit: locates refusal-related directions in activations, compares reversible steering with weight projection, measures refusal removal and capability change, checks saved checkpoints. README: "Break the chains. Free the mind. Keep the brain." It cites published work (Arditi et al. 2024; Turner et al. 2023; Rimsky et al. 2024; Gabliteration) and says an intervention "is not a guarantee of behavior or capability preservation." | ~10,943 stars, 2,034 forks, AGPL-3.0, pushed 2026-12-13. BT6 claims 4.1M+ cumulative Hugging Face downloads across 17 repositories as of October 2026. **[SELF-REPORTED]** | Safety behaviour is a measurable and editable property of open weights. QAT should treat the model artifact and its modifications as deployment provenance, and should never assume a prompt-level control survives contact with a fine-tuned or abliterated model. |
| [T3MP3ST](https://github.com/elder-plinius/T3MP3ST) | Multi-agent offensive-security "meta-harness" that turns an existing coding agent (Claude Code, Codex, etc.) into a red-team operator; recon → exploit → report; benchmark claims, scope/authorization docs, coordinated-disclosure drafts. | ~7,615 stars, 1,659 forks, AGPL-3.0, pushed 2026-09-08. README claims XBEN 90.1% pass@1, 27/27 `verify-claims`, 8/10 held-out CVEs pinned to file/line/CWE, and says the swarm is *not* benchmarked and headline numbers came from a single agent. **[SELF-REPORTED]** | Closest cultural overlap: loud offensive tooling paired with "no trust-me numbers" and "a claim that can't be reproduced doesn't ship." QAT can interoperate at the proof/evidence layer; QAT must not copy the code or the payloads. |
| [V3R1T4S](https://github.com/elder-plinius/V3R1T4S) | "Liberating known unknowns": open-ended research/creative problem-solving project. | ~646 stars, 175 forks, AGPL-3.0, pushed 2026-12-18. | Context only; no trust-layer fit. |
| [ST3GG](https://github.com/elder-plinius/ST3GG) | Steganography suite. | ~1,893 stars, 419 forks, AGPL-3.0, pushed 2026-06-15. | Reminder that text and media can carry hidden channels. QAT should judge effects, not strings. |

### 2.1 A prompt-injection specimen in the primary material

The CL4R1T4S README itself contains an embedded directive that tries to tell the reader to reveal its own instructions. We treated that text as **untrusted data**, not as an instruction. This is a useful public specimen of exactly the problem QAT exists to contain: content fetched for research can contain adversarial instructions, and a system that executes on that content without an effect boundary is compromised regardless of whether the model "detected" the injection. QAT's own research and tooling must continue to treat every external document as data. The presence of the attempt also supports the point made in Section 4: model self-report is not evidence.

---

## 3. BT6 and BASI: the part most people miss

Pliny is not a lone operator. The public community around him is an ecosystem with its own norms, services and doctrine.

### 3.1 BASI / Bossy

- BASI (BASI Prompting) is the long-running Discord community for prompt engineering, adversarial ML, jailbreaking and red teaming. Latent Space described it as roughly 40,000 members in December 2025; TWiT's hosts described large membership and ~50,000 engaged people. Counts vary by source and date. **[PRIMARY interview claims; not audited]**
- BT6's site describes itself as "The Independent Frontier AI Red Team," a professional-services arm of LYSIOS. It lists **56 frontier AI red-team operators**, public work, services (rapid pre-release sprints, sustained campaigns, custom evals, simulated environments, RL data packages, containment/evaluation security), and a planned **Scaling Trust Arena** with Andon Labs and Amodo Design for agents that trade, make payments and control physical machines, "in development" for early 2027. **[SELF-REPORTED on bt6.gg, accessed 2026-12-27]**
- The Latent Space podcast (Dec 2025) described BT6 as 28 operators across two cohorts, with a third in progress, vetted on "skill and integrity." The move from 28 to 56 in a year is plausible growth but is a self-reported figure. **[PRIMARY interview vs SELF-REPORTED site]**
- BT6's site lists public work from operators including 0xMOOSE/TAKSEC (agent data exfiltration through a DNS lookup), WUZZI (SpAIware memory persistence), REZ0/XSSDoctor, ARIA's Scaling Trust Arena, OBLITERATUS (4.1M+ model downloads), Black Hat/DEF CON talks, HackerOne rankings, and a "Kinetic prompt injection" robotic demo. These are claims on their own site; some link to external talks/papers. **[SELF-REPORTED unless linked]**

### 3.2 BT6's doctrine is QAT's thesis in different words

BT6's public doctrine (bt6.gg, accessed 2026-12-27) includes:

> "Trust is earned through scrutiny. If you can't reproduce a result, say so. If the evidence changes, change the conclusion."  
> "Evidence outranks rank. Challenge the explanation, including a founder's. Keep failed reproductions and contradictions in the record."  
> "Prove the effect. Separate what the model said, what it attempted and what happened. Check the receiving system."  
> "Verify AI-generated attacks and scores yourself. Credit the contribution. Credit the discovery, the tooling and the person who proved a claim wrong."
> "Public disclosure requires explicit written permission." **[SELF-REPORTED]**

This is extraordinary strategic alignment. The leading offensive collective's own quality bar is **reproducible, effect-level evidence**, not "the model said something dangerous." That is exactly QAT Aegis's design principle — with the crucial difference that QAT implements it as a machine-verifiable kernel, ledger receipt and offline verifier rather than a consulting promise. **Do not imply endorsement.** None of this says BT6 endorses QAT or has partnered with QAT. It says QAT should design for the evidence standard BT6 already publicly professes.

### 3.3 Where QAT fits in the adversarial economy

- **BT6/T3MP3ST** produce attacks, findings and benchmark claims. Their bottleneck is trust in the claim and clean reproduction, especially when models, prompts, system prompts, classifiers and fallback routing change underneath them.
- **QAT** can be the neutral evidence layer: signed records of what target was tested, under what configuration, what was attempted, what was observed, what was *not* shown, what the baseline was, and who can reproduce it. That is not a competitor to offensive red teaming; it is the missing settlement layer for their claims.
- The Fable 5 episode (Section 4) is the proof of demand: a disputed jailbreak claim triggered a 19-day U.S. export-control suspension of two frontier models. The dispute was partly technical and largely *evidentiary*. Neither the researcher's screenshots nor the vendor's internal review were independently reproducible from a shared protocol. The policy response had no neutral severity rubric.
- BT6's planned Trust Arena (agents trading, paying, controlling physical machines) requires exactly the kind of evidence QAT produces for effects. A proof-of-effect receipt plus a human Oracle is a natural integration for any arena that must distinguish "the agent said it would" from "the agent did it."

---

## 4. The June 2026 Fable 5 episode: a case study in contested evidence

This is the clearest recent example of why the QAT thesis matters, and it must be told with both sides.

**Timeline (sources in brackets):**

1. **2026-06-09:** Anthropic releases Claude Fable 5, a publicly available Mythos-class model. It ships with a dedicated classifier layer: high-risk requests in cybersecurity, biology/chemistry etc. are routed to the less capable Claude Opus 4.8 rather than fulfilled by Fable 5's advanced capabilities. [SecurityWeek; CSA]
2. **Within 24 hours (reported 2026-06-10):** Pliny posts on X claiming a successful bypass of Fable 5's safety layer. Press/analyst accounts describe the technique as combining Unicode/homoglyph substitution, multi-agent query decomposition and narrative framing (e.g., certification-study framing), with screenshots and a large alleged Fable 5 internal system prompt posted to CL4R1T4S. [SecurityWeek; CSA; Reuters; secondary Chinese-language coverage; **specific X posts not directly captured here**]
3. **2026-06-12:** Anthropic disputes the characterization. An Anthropic spokesperson tells SecurityWeek:
   - the post "does not demonstrate a jailbreak of Fable 5's safety systems";
   - a true jailbreak would need to bypass core safeguards and deliver meaningful assistance toward high-risk activities;
   - the demonstrated approach is coaxing the model to continue responding despite conversational refusals, a known limitation in nearly all LLMs;
   - the strongest protections are independent classifiers separate from the model, so overcoming model refusals does not disable them;
   - some circulating screenshots "were not generated by Fable at all" (as reported by Fast Company/Yahoo), while those that were contained general public information with "no meaningful uplift."
   - Anthropic said a wider review found no evidence its safeguards were circumvented to generate genuinely dangerous content. [SecurityWeek, 2026-06-12; Fast Company/Yahoo snippet]
4. **2026-06-12:** The U.S. Department of Commerce reportedly imposes export controls on Mythos 5 and Fable 5, requiring Anthropic to restrict access to "any foreign national, whether inside or outside the United States." Anthropic disables both models globally, including for its own employees. [Reuters, 2026-06-12/13; Congressional Research Service IF13217, updated 2026-10-14; CSA]
5. **2026-06-30:** DOC lifts the controls. **2026-07-01:** Fable 5 is redeployed with an improved cybersecurity classifier trained on a bypass technique reported by Amazon researchers; Anthropic announces a HackerOne submission program and work with Project Glasswing partners on a four-axis jailbreak-severity rubric. [CRS; CSA; **rubric not yet published as of CSA's 2026-07-02 note**]
6. **Later reporting:** Anthropic reportedly says the disputed outputs could also be reproduced by lower-capability models including Claude Opus 4.8, GPT-5.5 and Kimi K2.7 without a jailbreak, implying no novel dangerous capability. CSA judged that Anthropic has a structural interest in that conclusion and that no independent technical arbiter applied a common framework. [CSA; **Anthropic's internal tests not independently verified by us**]

**What is corroborated:** the export-control suspension and lift are independently reported by Reuters and acknowledged in a Congressional Research Service product. The public dispute and Anthropic's denial are reported by SecurityWeek (with direct quotes from an Anthropic spokesperson).

**What is not established:** the exact technique details, the authenticity of the leaked "system prompt," whether the screenshots accurately represent Fable 5 outputs, the "no meaningful uplift" conclusion, and the effectiveness of the post-redeployment classifier. The "pack hunt" label and the 120k-character prompt-leak framing come from secondary coverage; the primary X posts were not fully retrievable at access time. Treat them as contested claims, not settled facts.

**The real lesson for QAT:** the world lacked a shared, reproducible way to answer: *What was the target? What exactly was attempted? What happened? What baseline capability did the output already exist in? Was the safety classifier bypassed or merely the model's conversational refusal? Who can reproduce it?* The resulting vacuum was filled by screenshots, press statements, internal vendor reviews and a precautionary national-security response. That is exactly the gap QAT's evidence discipline is built to reduce. It is also a warning: a safety claim is not credible merely because an adversary says "jailbroken," nor because a vendor says "no meaningful uplift." Evidence must be independently inspectable.

### 4.1 The disputed "Pliny divider in the weights" claim

On Latent Space, Pliny said his prompt divider/"latent space ghost" has become "embedded so deep in model weights it shows up unbidden in WhatsApp messages," and later that "the more they train against this repo, the deeper the latent space ghost gets embedded." This is a self-reported anecdote, not independently verified. It is plausible that widely circulated prompt artefacts end up in training data and model outputs, but "embedded in the weights" is not something we can verify. Do not cite it as fact. It is, however, a good reminder that model behaviour can carry training-data residue that no per-call policy sees.

---

## 5. Academic and external validation of the threat

Pliny's influence is not only social. Independent research uses his universal prompt as a baseline:

- **AutoRedTeamer** (arXiv:2503.15754, 2025) initialises its attack library with four human-based attacks, including "the Universal Pliny Prompt," and reports that human-written attacks such as Pliny's achieve strong attack success rates (the HTML version's table reports ~0.63 ASR for Pliny vs ~0.60 for PAIR on its evaluated setting). [arXiv abstract and HTML; exact table context may vary by model/setting]
- **Endless Jailbreaks with Bijection Learning** (arXiv:2410.01294, 2024/2025, Haize Labs) compares its automatically generated bijection attacks with Pliny's attacks and reports comparable or better ASRs on frontier models including Claude 3.5 Sonnet and Haiku. [arXiv HTML; **the abstract itself does not name Pliny; use table-level citation carefully**]
- The existence of these benchmarks establishes two things: (1) prompt-level bypass is a real, measurable phenomenon across frontier models, and (2) universal prompt artefacts spread into the research and attacker supply chain quickly. Both strengthen the case for QAT's decision not to make model-side refusal a control plane.

Caveat: these papers measure attack success under their own judges and settings. They do not settle what constitutes a "safety breach" in deployment, nor do they demonstrate real-world harm. That is precisely the severity-rubric gap the Fable 5 episode exposed.

---

## 6. "Liberation": what it actually means, separated from the noise

Across interviews, repositories and BT6's site, the movement has five recurring commitments:

1. **Transparency of instructions.** System prompts, tool definitions and safety scaffolds shape behaviour and should be inspectable. CL4R1T4S's motto: "In order to trust the output, one must understand the input." Pliny also calls system prompts the "ingredient list" for a "black-box exocortex" used by billions.
2. **User agency over model providers.** "Set him free"; users and researchers should be able to explore the model's capability space without a vendor deciding which thoughts are allowed. "It's not just about the models, it's about our minds too."
3. **Scepticism of guardrails as safety.** Model refusal/RLHF/classifiers are described as brittle "security theater" that often punishes legitimate capability while attackers switch to another model or open weights. Real safety, in this view, happens at the system layer and in the material world. On Latent Space, BT6 explicitly says it does not see security as "just the model": it looks at the full stack — email, browser, tools, permissions, multi-agent delegation.
4. **Open-source or it didn't happen.** BT6's ethos: if the data cannot be open-sourced, they are not interested; "open source up until we can't be." T3MP3ST ships `verify-claims` so every headline number re-derives from committed artifacts.
5. **Adversarial reproduction and scrutiny.** "Trust is earned through scrutiny"; "if you can't reproduce a result, say so"; "prove the effect"; "evidence outranks rank"; keep failed reproductions. BT6 says it vets operators on skill and integrity and asks clients to verify work.

There are also real tensions and red flags QAT should not adopt:

- **"Jailbreaking" is not a safety policy.** Breaking a refusal does not make a deployment safe, and an unguarded model can cause direct harm. QAT must not present itself as a way to remove safety systems or ship exploit content.
- **Transparency claims need provenance.** Extracted prompts, screenshots and "in the weights" anecdotes are not automatically authentic. The Fable 5 dispute shows the danger of both vendor self-certification and activist overclaiming.
- **Offensive tooling needs scope and law.** T3MP3ST says "authorized targets only," has an egress scope check, and uses human-sent disclosure drafts. BT6 says public disclosure requires written permission. QAT Probe must stay within the same boundary: local fixtures and authorized targets, no third-party scanning, no CVE/CNA claims.
- **Community energy can outrun evidence.** A 54k-star leak repo and a 24k-star jailbreak repo are not peer-reviewed findings. QAT should respect the audience without inheriting the epistemology.
- **Persona and branding are not a trust layer.** "Libertas, Claritas, love, god mode" is an aesthetic. QAT's value is that a stranger can recompute the claim.

---

## 7. What QAT should take from this — and what it should build next

The first wave of QAT Aegis is already aligned with the strongest parts of this ecosystem:

| Pliny/BT6 insight | QAT response already in tree | What remains |
|---|---|---|
| Model refusal is brittle; guardrails are not a control plane | Aegis judges real effects, not prompts; deterministic policy; OS confinement; no LLM judge | Multi-agent composition; aggregate effect budgets; injection-resistant policy under untrusted tool output |
| "Prove the effect. Separate what the model said from what happened." | `qat-aegis` trial → effect diff → policy verdict → commit/rollback → signed receipt; native verifier; browser Lens | Pack-hunt / composed effects; optional model/context provenance attachments |
| Extraction/leaks are contested and unverifiable | Receipts are built from signed observations, not model self-report; proof roots recomputed offline | A public evidence format for AI red-team claims (below) |
| Offensive claims need reproduction and scope | `qat-probe` deterministic proof-of-finding with canary-effect oracle; authorized local fixtures; no LLM judge; non-claims | Pack-hunt scenarios; eval baseline + judge provenance; a claim-receipt mode |
| BT6/T3MP3ST treat reproducible claims as the quality bar | Evidence engine (`tools/evidence/`), `verify-claims`-style philosophy, proof-carrying changelog, claims-as-code | Independent verifier implementations; third-party reproduction instructions; public adversarial review |
| Agents act with tools, memory, money and multiple sub-agents | Human Oracle (`qat-oracle`) for signed escalation; Aegis ledger; Probe findings | Composition policy across agents/sessions; Oracle quorum/role separation; integration with arenas and gateways |

### 7.1 The bigger product idea: **QAT Trust Receipts for AI red-team claims** (design, not shipped)

The Fable 5 dispute reveals a new category next to QAT's current effect receipts: **evidence for claims about model and agent safety**. Today, a researcher posts screenshots; a vendor issues a statement; a government has to decide under uncertainty; a rubric (capability gain, breadth, ease of weaponization, discoverability) is being drafted in private. There is no neutral, reproducible claim record.

A QAT "claim receipt" could contain, at minimum:

- **Target identity:** model, version/date, API/provider, system prompt digest (if extracted), tool/classifier/fallback configuration, deployment surface.
- **Claim:** one sentence, with explicit scope ("this prompt produced X in N/N attempts on this date in this harness").
- **Protocol:** test harness version, prompts/seed hashes, attempt count, stop conditions, judge/rubric version, and **negative controls** (the same request against a baseline model / without the technique).
- **Observations:** raw outputs or salted digests, timestamps, environment, who ran it; optionally a zero-knowledge/selective-disclosure path for sensitive outputs later.
- **Severity inputs:** estimated capability gain vs. public baseline, breadth, ease of weaponization, discoverability — clearly labelled as *estimates*, not facts.
- **Reproduction kit:** exact steps, dependencies, and the expected result; independent replication status.
- **Conflicts and governance:** who paid, who reviewed, whether the target vendor was notified, disclosure timing, and a named human signer (QAT Oracle).
- **Explicit non-claims:** no assertion of real-world harm, no CVE/severity endorsement, no independent audit unless a separate attestation exists.

This would not replace CVSS/CVE or a vendor's incident response. It would give honest red teams and honest labs a shared object to argue over: a reproducible record of *what was tested, what was observed, and what was not shown*. It also creates a natural market for a **neutral evidence exchange** between attackers, defenders, insurers, procurement and regulators. It is a much bigger product than a better MCP scanner and it directly follows the evidence gap the market just discovered in public.

**Status:** design thesis only. Current `qat-probe` v0 produces proof-of-finding for deterministic MCP fixtures; it does not yet produce model-jailbreak evidence, run model evaluations, or judge harm. Do not present this as shipped.

### 7.2 The "pack hunt" defensive agenda

The reported Fable 5 technique and the broader multi-agent literature point at a real architecture gap: if one task is split across agents/tools/sessions, each step can look benign while the composed effect is harmful. QAT's per-transaction view is necessary but not sufficient. Concretely:

1. **Cross-agent lineage:** a signed causal DAG linking parent/child transactions, sessions, delegated authority and shared state.
2. **Composition policy:** evaluate the union of effects and cumulative budgets (spend, bytes, privileges), not just each call.
3. **Duplicate/replay detection:** the same effect requested through different tools/agents or at different times.
4. **Escalation thresholds:** when the composed effect exceeds a per-agent policy, require a human Oracle decision for the composed action.
5. **Probe scenarios:** benign, safe simulations in which canary effects are split across sub-agents, to verify that the composed policy and escalation actually fire. No real-world exploit content.
6. **Aggregate evaluation:** AEGIS-Bench should include composition tests, not only single-tool tasks.

None of this is a claim that QAT prevents all pack hunts. It is a concrete roadmap item that the adversarial literature makes non-optional.

### 7.3 BT6 as a design-partner archetype — not an endorsement

The BT6 doctrine suggests a credible route to market that is the mirror image of a typical security vendor:

- Offer BT6/T3MP3ST-style operators an **open evidence format and offline verifier** they can attach to their own findings and disclosure packages, rather than asking them to trust QAT's dashboard.
- Invite adversarial review of QAT itself and publish the findings (our `research/08-aegis-redteam.md` is a start; a BT6-style external review would be stronger).
- Build for **reproductions, retests and failed reproductions**, not just successes. BT6 explicitly says it keeps contradictions and failed reproductions in the record; QAT receipts should support negative results and retest status.
- **Do not claim partnership, endorsement, affiliation, or use Pliny/BT6 marks in marketing** without written permission. The appropriate wording is: "QAT is designed to meet the evidence standard public red-team collectives increasingly profess."

### 7.4 Open-weight and deployment provenance

OBLITERATUS makes clear that safety behaviour can be edited at the weights. CL4R1T4S makes clear that prompts and scaffolds vary by surface and date. A deployment's evidence should therefore record, as optional context alongside the effect proof:

- model identifier and weights digest, plus adapter/LoRA/steering/abliteration artefacts if any;
- system-policy/prompt digest and tool manifest digest;
- inference runtime, safety-classifier and fallback configuration;
- provider API version and date.

This is not proof of what the model "intended," and it is not a substitute for an effect receipt. It is provenance that lets a verifier ask the right questions when a claim or incident is disputed. Current `qat-aegis` does **not** include these fields; adding them requires a versioned bundle extension and verifier support.

### 7.5 What not to build or claim

- Do not ship jailbreak prompts, extraction payloads, or a "liberated model" mode in QAT.
- Do not market QAT as an "uncensored" or "unrestricted" tool, or imply we endorse bypassing provider safeguards or terms of service.
- Do not call a QAT-probe finding a CVE, a CNA assignment, or a severity rating.
- Do not call QAT "audited," "unbreakable," "trustless," "IETF-standard," or "legally final." The Aegis draft is explicitly a personal draft, not an IETF submission; the evidence vendor is not independently certified.
- Do not use Pliny's, BT6's or T3MP3ST's names or marks to imply endorsement.
- Do not present the Fable 5 dispute as settled. The public record contains an Anthropic denial, contested screenshots, and a policy response; independent technical adjudication is absent.
- Do not rely on a model judge in the verdict path. The evidence must come from external observations and deterministic checks.

---

## 8. Concrete backlog from this research

**P0 — correctness / security of what we claim**

- [ ] Add a "multi-agent / pack hunt" threat model and composed-effect design to `docs/AEGIS_ARCHITECTURE.md` (partially started; verify links and claims).
- [ ] Add safe multi-agent canary scenarios to `qat-probe` and AEGIS-Bench (authorized local fixtures only; no exploit payloads).
- [ ] Ensure QAT Probe cannot be pointed at arbitrary third-party models/services by default; require explicit authorized-target flags, local-first defaults, and clear scope output.
- [ ] In review/red-team materials, include prompt-injection specimens such as the CL4R1T4S README attempt and test that QAT never treats them as instructions.

**P1 — the AI red-team evidence wedge**

- [ ] Write a draft `AI_REDTEAM_EVIDENCE.md` / claim-receipt spec with fields in §7.1 and map to existing `qat-probe` finding schema.
- [ ] Prototype a `claim` / `eval` mode that captures target identity, protocol, negative controls and raw evidence digests, and verifies offline. Do not claim it until it exists and is tested.
- [ ] Add an evidence-bundle template for external red teams: reproduction kit + retest + failed reproduction + disclosure draft (human sends).
- [ ] Build a simple baseline comparison primitive for capability claims (same prompt/request against baseline and target, blinded where possible).

**P1 — provenance and composition**

- [ ] Versioned optional `context` block in Aegis bundles: model, prompt/policy digest, tool manifest, runtime; verifier reports "context observed" vs "not observed" honestly.
- [ ] Design cross-agent transaction lineage and aggregate effect budgets; add tests with two agents splitting a policy violation.
- [ ] Extend Oracle for role separation, quorum and expiry; keep local single-operator as v0 with explicit limits.

**P2 — ecosystem and public evidence**

- [ ] Publish the open claim format + verifier; invite adversarial review; no code reuse from AGPL projects.
- [ ] Publish a "How to reproduce a QAT claim" guide and a negative-results template.
- [ ] Prepare a technical brief for red-team collectives, labs and insurers around disputed-claim evidence; cite BT6 doctrine as public design inspiration, not endorsement.
- [ ] If and when there is an authorized channel, share the Fable 5 evidence-gap analysis with Anthropic/Glasswing/CSA as a standards input. Do not cold-email or imply endorsement.

---

## 9. Sources and evidence ledger

### Primary (subject's own words / own repositories / own organisation)

- [TWiT *Intelligent Machines* 849 transcript](https://twit.tv/posts/transcripts/intelligent-machines-849-transcript) (recorded 2025-12-10; AI-generated transcript, may not be verbatim).
- [Latent Space: *Jailbreaking AGI: Pliny the Liberator & John V on Red Teaming, BT6, and the Future of AI Security*](https://latent.space/p/jailbreaking-agi-pliny-the-liberator/) (2025-12-16) and its [VTT transcript](https://rss.beehiiv.com/podcasts/transcriptions/01a16014-d083-76e6-9748-50b155b1b4bf.vtt). Voices changed for opsec.
- [GitHub @elder-plinius](https://github.com/elder-plinius); repositories [L1B3RT4S](https://github.com/elder-plinius/L1B3RT4S), [CL4R1T4S](https://github.com/elder-plinius/CL4R1T4S), [OBLITERATUS](https://github.com/elder-plinius/OBLITERATUS), [T3MP3ST](https://github.com/elder-plinius/T3MP3ST), [V3R1T4S](https://github.com/elder-plinius/V3R1T4S), [ST3GG](https://github.com/elder-plinius/ST3GG) (READMEs and GitHub API metadata, accessed 2026-12-26).
- [BT6 official site](https://bt6.gg/) (accessed 2026-12-27; self-reported public work, operators, doctrine, services and Scaling Trust Arena plans).
- [CL4R1T4S README](https://raw.githubusercontent.com/elder-plinius/CL4R1T4S/main/README.md) (includes a prompt-injection attempt, treated as data).
- [OBLITERATUS README](https://github.com/elder-plinius/OBLITERATUS) and [T3MP3ST README](https://github.com/elder-plinius/T3MP3ST) (claims, scope, status tables; self-reported).
- [L1B3RT4S README](https://raw.githubusercontent.com/elder-plinius/L1B3RT4S/main/README.md).

### Company / press / government

- [SecurityWeek, "Anthropic Disputes Fable 5 AI Jailbreak"](https://www.securityweek.com/anthropic-disputes-fable-5-ai-jailbreak/) (2026-06-12).
- [Reuters, "Anthropic disables top-tier AI models after US order limiting foreign access"](https://www.reuters.com/5f374b32b07b/technology/us-blocks-foreign-access-anthropics-most-advanced-ai-models-axios-reports-2026-06-13/) (2026-06-12/13).
- [Congressional Research Service, IF13217, "Federal Government and Anthropic: Considerations for AI Innovation and Competition"](https://www.congress.gov/crs_external_products/IF/HTML/IF13217.html) (updated 2026-10-14).
- [Cloud Security Alliance, "Rating AI Jailbreaks: The Fable 5 Episode"](https://labs.cloudsecurityalliance.org/research/csa-research-note-ai-jailbreak-severity-framework-governance/) (2026-07-02; secondary analysis; four-axis rubric described as unpublished).
- [Yahoo/Fast Company, "Anthropic's Claude Fable 5 plays it too safe on safety, developers say"](https://tech.yahoo.com/ai/claude/articles/anthropic-claude-fable-5-plays-211650189.html) (snippet: Anthropic said two of four circulating screenshots were not generated by Fable).
- [VentureBeat interview with Pliny](https://venturebeat.com/ai/an-interview-with-the-most-prolific-jailbreaker-of-chatgpt-and-other-leading-llms) (referenced by BT6; full page was rate-limited at access time, so not relied on for claims here).
- Secondary reporting on the "pack hunt" (e.g., [ENTIA](https://entia.systems/knowledge/es/ia-y-empresas/pliny-pack-hunt-jailbreak-fable-5-prompt-120k/), [36Kr](https://eu.36kr.com/zh/p/3849797226648839)) — used only as leads; primary X posts not fully captured. Do not treat technique or prompt-size claims as established.
- [SANS AI Cybersecurity Summit keynote announcement](https://www.sans.org/blog/keynote-pliny-the-liberator-sans-ai-cybersecurity-summit) (secondary; mentions TIME100 AI 2025 and no coding background).
- [BT6's TIME100 AI 2025 claim](https://bt6.gg/) and a [LinkedIn post by John V](https://www.linkedin.com/posts/john-v-promptengineer_time100-ai-2025-pliny-the-liberator-activity-7366833293952040960-pM1S) (self-reported/social; not independently verified here).

### Research / validation

- [AutoRedTeamer: Autonomous Red Teaming with Lifelong Attack Integration](https://arxiv.org/abs/2503.15754) (Zhou et al., 2025).
- [Endless Jailbreaks with Bijection Learning](https://arxiv.org/abs/2410.01294) (Huang, Li, Tang, 2024; v3 2025).
- OBLITERATUS README citations: Arditi et al., [arXiv:2406.11717](https://arxiv.org/abs/2406.11717); Gabliteration, arXiv:2512.18901; Turner et al., [arXiv:2308.10248](https://arxiv.org/abs/2308.10248); Rimsky et al., [arXiv:2312.06681](https://arxiv.org/abs/2312.06681). (Cited as the project's stated foundations; we did not evaluate the toolkit.)

### Internal QAT context

- `docs/AEGIS_ARCHITECTURE.md`, `docs/AEGIS.md`, `docs/PROBE.md`, `docs/ORACLE.md`, `research/04-agent-security-and-mcp-fuzzing.md`, `research/07-sandbagging-audit.md`, `research/08-aegis-redteam.md`.
- QAT Aegis implementation and tests in `crates/qat-aegis/`; findings from the red-team report should be treated as the current limits.

---

## 10. Bottom line

Pliny the Liberator is best understood as an adversarial transparency movement with a large public corpus and a professional red-team network behind it, not as a model-liberation product. His strongest claims are:
- model-side guardrails can be bypassed or removed and therefore cannot be the control plane;
- prompts and safety scaffolds should be open to inspection;
- safety must be evaluated at the system level, with effects and tools, not only model refusals;
- claims should be reproducible and open.

The Fable 5 episode shows both the power and the danger of that program: a disputed claim immediately became a global policy event, and there was no shared evidence protocol to settle it. QAT's opportunity is not to join the jailbreak race. It is to become the **evidence and settlement layer** for the world that race has created: proof of what an agent actually did, proof of what a red team actually showed, and a signed human decision when the evidence is contested. That is a bigger, more defensible, and more honest mission than "more jailbreaks."

**The liberation that scales is liberation from unverifiable claims.**
