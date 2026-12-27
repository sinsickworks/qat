# QAT Aegis — sovereign & enterprise wedge: evidence-room pilots

**Status:** owner-facing strategy + outreach drafts · 2026-12-27 · **nothing here has been sent, quoted, signed or published.** There are **no customers, no paid pilots, no revenue, no LOIs, no design partners and no endorsements.** No price below has been quoted to anyone; all prices are **hypotheses to test**.
**Not legal, tax, insurance, investment or procurement advice.** Contracts, data protection, export controls, employment and claims handling need qualified counsel in the relevant jurisdiction. This file is not an offer, a quote, or a commitment to deliver.
**Claims source of truth:** [AEGIS_CLAIMS.md](../AEGIS_CLAIMS.md). **Related:** [LAUNCH_MECHANICS.md](LAUNCH_MECHANICS.md) (L6 summary), [DESIGN_PARTNERS.md](DESIGN_PARTNERS.md), [BUSINESS_MODEL.md](BUSINESS_MODEL.md), [AQABA.md](AQABA.md), [ENTERPRISE.md](../ENTERPRISE.md), [PRIVACY.md](../PRIVACY.md), [THREAT_MODEL.md](../THREAT_MODEL.md), [EVIDENCE_ROOM.md](../EVIDENCE_ROOM.md), [HERMETIC.md](../HERMETIC.md), [research/06](../../research/06-strategy-and-moat.md).

**The one-sentence wedge:** an **evidence room** for one consequential agent workflow — a bounded, paid engagement that puts QAT Aegis around a real action and leaves the customer with portable, offline-verifiable evidence, a runbook, and an honest list of what the evidence does **not** prove.

**What we are not selling:** certification, an audit opinion, legal or compliance sign-off, "sovereignty", security clearance, government approval, insurance, an "unbreakable" boundary, or a badge. The open core stays Apache-2.0; paid work is time, integration, evidence packaging, threat modelling, training and a named human to answer for it.

---

## 1. Why this wedge, and why now (honest version)

- **The gap is real and narrow.** Gateways decide before a call; logs and observability describe what was recorded; sandboxes isolate. None of them, by itself, gives a third party a portable receipt of the **observed effect** and the **policy verdict** that can be recomputed offline. That is the object QAT is testing. (Category map with primary docs: [LAUNCH_MECHANICS.md](LAUNCH_MECHANICS.md) §3.)
- **The buyer is not "everyone who wants proofs".** The first buyer has (a) an agent action with real consequences, (b) a third party who will not simply trust the vendor's log — auditor, counterparty, insurer, regulator, board or customer — and (c) a budget line for audit/assurance/security engineering. If (b) is absent, the evidence room is an interesting demo, not a purchase.
- **The timing argument is credibility, not fear.** Do not sell "the EU AI Act deadline" or "regulators will fine you". The EU AI Act's high-risk obligations have been delayed/adjusted (see §7 and [research/06](../../research/06-strategy-and-moat.md)); regulations are a tailwind for evidence design, not a countdown. Sell the customer's own audit/incident/insurance question.
- **Our credibility is early.** No external audit, no independent verifier, no production boundary, no reference customer. That is why the first offer is a **bounded, disclosed, evidence-room pilot** with a named scope and an explicit "what this does not prove" section — not an enterprise platform licence.

**The one-sentence honest pitch:**

> "We will not make your agent safe or compliant. We will wrap one workflow in a trial/commit/evidence discipline, give your reviewer an offline kit to recompute what happened, and write down exactly what that evidence can and cannot support. If it is not useful in your workflow, you should not buy the next tier."

---

## 2. Ideal customer profiles (ICP) and sequencing

| Segment | Job to be done | Trigger | Entry offer | Why now / why QAT | What must be true before we can serve them | Honest disqualifiers |
|---|---|---|---|---|---|---|
| **AI platform vendors / OEMs** | Embed evidence in their product to pass enterprise security/procurement reviews | Enterprise deal blocked on "prove what the agent did"; regulated customer | Design partnership → evidence-room PoC around one customer workflow | QAT supplies an evidence object and verifier they do not have to invent; open core avoids vendor lock | SDK/API stability, multi-tenant story, SSO/RBAC, SLA, external audit, deprecation policy — **mostly not there yet** | If they need production-grade platform/SSO/SLA now, we are not ready; start as R&D design partner, not production |
| **MCP gateways / agent harnesses** | Pair pre-action policy with post-effect evidence; give customers receipts | Customers ask "what actually happened?" after an allowed tool call | Evidence sidecar/adapter design partner + PoC | Natural complement: their gateway owns authority; QAT owns effect evidence | A real sidecar/adapter with tests; upstream review; clear boundary (their policy ≠ QAT evidence) | If they claim their logs are already sufficient, or won't accept an external evidence component, stop |
| **Red teams / AI-safety labs** | Make findings reproducible; distinguish claims from effects; bounded testing | A disputed finding, regression testing, evaluation integrity | Probe evidence-room PoC; claim-receipt design workshop (design only) | Probe gives a deterministic canary-effect proof-of-finding; Aegis gives effect receipts for remediation; claim receipts are a design brief, not shipped | Written authorization for any target; no offensive tooling; publication terms; no CVE/CNA claim | If they want exploit generation, stealth or jailbreak playbooks — outside scope; if they need a full scanner, Probe is 18 cases |
| **Regulated fintech / health** | Defensible audit trail for agent actions; incident reconstruction; third-party assurance | Internal audit finding; DORA/GDPR/consumer-duty review; AI governance committee | Discovery → evidence-room PoC in a non-production environment | Local-first, offline verification, explicit non-claims; no cloud dependency in the decision path | DPA/SCCs, security questionnaire, audit/pen test, SOC 2 readiness, SSO/RBAC, data residency, external review — **gaps to close** | If they require an audited production boundary or certification now, we are not a fit; do not sell beyond scope |
| **Defense / government contractors** | Evidence and accountability for agent actions in sensitive workflows | Programme requirement, prime's assurance review, sovereign data constraints | Discovery only; partner with a prime; no classified data | Neutral, local-first, bilingual operator bench; evidence room can be deployed on customer infrastructure | Export-control review, data classification, facility/clearance (none), entity, counsel, prime relationship, official procurement path | **No security clearance, no government endorsement, no classified data, no ITAR/EAR claims.** If they need cleared personnel/facility, we cannot prime |
| **Insurers / brokers / auditors** (later) | Evidence inputs for underwriting/claims/audit | A loss, a dispute, or an audit question about agent actions | Evidence-format review / data workshop (not an insurance product) | Recomputable action evidence and signed decisions could feed their questions; loss data would compound | External audit, independent verifier, real loss/refusal data, licensed partner; **none of these exist yet** | Do not sell "insured", "underwritten", "audit-grade" or certification; we are not a licensed insurer/auditor |
| **Aqaba / MENA regional operators** | Data-sovereignty-aware evidence and bilingual human review | Regional AI adoption; Arabic/English operations; data-residency concerns | Local discovery + pilot with counsel | Local presence, time-zone bridge, bilingual docs/operators; neutral base | Local entity, PDPL/cloud-policy counsel, real deployment that keeps data where claimed | Do not call it "sovereign" until the deployment does what the word implies; no "digital Switzerland" |

**Sequencing:** (1) gateway/harness and red-team design partners → (2) AI platform OEM → (3) regulated fintech/health discovery → (4) public-sector/defense via partners later → (5) insurers/auditors after external audit and real data. Do not start with the largest, most regulated logo; start where one workflow can be proven and a reviewer will talk to us.

---

## 3. Evidence-room offer: three tiers + one optional retainer

**Name for external use:** **QAT Aegis Evidence Room** (pilot). Do not call it "QAT Verified", "certified", "audited" or "compliance attestation".

### 3.1 Tier 0 — Evidence Readiness Conversation (free)

- **Duration:** 45–60 minutes, remote.
- **Price:** free. Not counted as pipeline revenue.
- **For:** qualifying whether there is a third-party evidence question worth a bounded pilot.
- **Deliverable:** owner's written notes (no formal report): the one workflow, the effect, who would rely on the evidence, current evidence, likely gaps, go/no-go.
- **Customer inputs:** a named workflow owner and 30 minutes of honest description.
- **Not included:** NDA required? No (do not request confidential data on this call); no audit, no architecture review, no assessment brand.

### 3.2 Tier 1 — Evidence Discovery (2 weeks, fixed fee)

- **Price hypothesis:** **$5,000–$12,000** fixed. (Not a quote; validate in discovery; narrower scope at the low end.)
- **For:** a team that has one workflow and wants a defensible map of where the evidence is, what it proves, and what a pilot would need.
- **Deliverables:**
  1. Scope and authorization brief (workflow, effect classes, boundaries, data classification, named contacts).
  2. Current-state evidence map: what is logged/decided today, by which system, who would have to trust it, where it can be mutated.
  3. Threat-model review: assets, actors, trust boundaries, failure modes relevant to the workflow, using [THREAT_MODEL.md](../THREAT_MODEL.md) and the Aegis architecture as inputs; gaps called out.
  4. Requirements for a portable receipt: effect coverage, policy questions, human decision, retention, key custody, verifier needs.
  5. Artefact gap list for the customer's audit/security/procurement path (not a certification).
  6. Pilot success criteria and a go/no-go recommendation, including "do not pilot" if the evidence question is not real.
  7. 60-minute readout + written summary.
- **Customer inputs:** 2–3 hours of SME/security/audit time, access to current-state documentation, one workflow owner.
- **Not included:** installing code, building an integration, writing production policy, external audit, legal/compliance advice, certification.

### 3.3 Tier 2 — Evidence-Room PoC (4–6 weeks, fixed fee)

- **Price hypothesis:** **$18,000–$35,000** fixed. (Low end: one environment, one surface, synthetic data. High end: more surfaces/days, two reviewers, complex environment.)
- **For:** a team that wants to see one workflow produce portable evidence and be independently checked, before a production commitment.
- **Deliverables:**
  1. Scoped integration of Aegis (and, where in scope, Probe/Oracle/Compose) around **one** workflow, run in a customer-approved environment (customer-hosted preferred; or a sanitised lab/VM; or an agreed QAT lab).
  2. Policy and workflow configuration for the agreed effect classes; an explicit coverage statement ("files only", "does not observe network", etc.).
  3. **2–5 real evidence bundles** produced from agreed test actions (allowed commit + blocked attempt + at least one failure/negative case where safe), with the ledger key pinning process.
  4. **Offline evidence-room kit** for each shared bundle: the bundle/proof, pinned public key, verification instructions, checksums, and the verifier artifact where licensing/export allows. Building block: `qat evidence-room export` ([EVIDENCE_ROOM.md](../EVIDENCE_ROOM.md)); **test Aegis compatibility at preflight — do not claim it works until it does.** If the built-in export does not cover Aegis, deliver an equivalent offline kit and say so.
  5. A runbook: how to generate, store, export, verify, retain and delete evidence; key custody; failure modes; what to do when verification fails.
  6. Findings report: what the evidence proves; what it does not; residual risks; defects discovered; prioritized backlog; honest negative results.
  7. 60–90-minute readout with the workflow owner and a reviewer, plus a 30-day follow-up check-in.
- **Customer inputs:** a test environment and authorised actions, a named security/engineering owner, a reviewer who would actually rely on the evidence, data classification/NDA, a change window, and a decision on whether findings may be published (anonymised; written consent).
- **Not included:** production cutover; custom typed-effect adapters beyond the agreed scope (quote separately); a general security audit or pen test of the customer's systems; external audit opinion; 24/7 support; legal/compliance advice; certification; insurance; any guarantee that an agent action is safe or policy is wise.

### 3.4 Tier 3 — Production Readiness (8–12 weeks, fixed fee; only after Tier 2)

- **Price hypothesis:** **$45,000–$90,000** fixed. (Only for an organisation that has completed a Tier 2 or equivalent and wants to prepare one production-adjacent workflow for an internal or external review. No Tier 3 has been sold.)
- **For:** taking one validated evidence-room workflow toward production, with the hygiene an auditor/security reviewer will ask for.
- **Deliverables:**
  1. Hardening plan and implementation for the agreed workflow: least-privilege operation, key management/custody design, release verification, failure handling, backup/restore of evidence where applicable.
  2. CI integration: the composite GitHub Action (pinned to a commit SHA) and/or CLI verification in the customer's pipeline; SBOM/provenance plan for QAT artefacts; supply-chain controls appropriate to the customer's environment.
  3. Incident runbook: what to do if a bundle fails verification, a key is suspected compromised, evidence is lost, or the recorder is suspected compromised; contact tree; preservation/deletion.
  4. Operator training for the customer's reviewers: how to read a bundle, what is signed-only, what is recomputed, what "self-consistent" means, what to escalate.
  5. Scope and support for an **independent external review/audit** (customer-funded; the reviewer must be independent of QAT; QAT may coordinate, not grade itself); go/no-go memo for production.
  6. Handover pack and an executive readout; 30-day follow-up.
- **Customer inputs:** Tier 2 evidence, security/legal/audit stakeholders, a production-adjacent environment (not live customer data unless separately approved), budget for an independent reviewer, change management.
- **Not included:** certification, legal/compliance opinion, 24/7 managed service, SLA unless separately priced and staffed, insurance, security clearance, government approval, or any promise that the workflow is "production-ready" until the customer's own review says so.

### 3.5 Optional retainer (hypothesis; only after Tier 2/3)

- **Support/retainer:** **$2,500–$6,000/month** for a bounded number of support hours (e.g., 8–20), evidence review, policy changes, incident assistance during business hours (Aqaba UTC+3; bilingual Arabic/English). No 24/7, no SLA credits, no on-call until staffed and contracted. Do not offer this until the founder can actually deliver it.
- **Oracle SLA / Witness retention:** **do not offer yet.** Oracle is a local single-operator prototype; no witness/anchoring service or 24/7 operator bench exists. Sell these only after staffing, test, external review and (for insurance) licensed partners.
- **Custom effect adapters / integration build:** quote separately after discovery; do not bundle unquantified custom work into a fixed fee.

### 3.6 Pricing rules (protect the pilot and the claim)

- These are **hypotheses**, not list prices. No one has been quoted or paid. Validate with 5–8 discovery conversations and at least 2 paid Tier 1/2 engagements before treating any number as a price.
- **The ranges sit deliberately below the "$150k–$400k ACV sovereign evidence room" pitch that the strategy memo recommends killing** ([research/06](../../research/06-strategy-and-moat.md)) and below the "$150k+" enterprise fiction in [BUSINESS_MODEL.md](BUSINESS_MODEL.md). They are sized to a solo-founder services engagement; if the scope requires a team, re-scope and re-price rather than pretend.
- Fixed fee per tier; 50% on signature and 50% on delivery (Tier 3 milestone-based); expenses at cost, pre-approved; remote-first (travel only if agreed). Payment in USD unless otherwise agreed; taxes per applicable law; net 15–30 days is a hypothesis, not a policy.
- **No success fee tied to compliance, certification, insurance or audit outcomes.** No discounts for testimonials; a case study requires separate written consent and is never a condition of a discount.
- **Do not underprice below delivery cost** to win a logo. Track hours and cost per tier from the first pilot; if the low end is unprofitable, narrow the scope.
- **No enterprise platform licence today.** An annual platform/SaaS price can only be discussed after an external audit, operational readiness, SSO/RBAC and at least two paid pilots. Do not publish a "starting at" price for a product that does not exist.
- **Existing offers in [ENTERPRISE.md](../ENTERPRISE.md)** ("72h MCP Hardening Sprint", "Sovereign Compliance Attestation", "QAT Fleet Command" with "from $" placeholders) need to be aligned with this plan before any outreach. The "Sovereign Compliance Attestation" name in particular conflicts with the no-certification guardrail; revise it with counsel or retire it. **This file does not edit those materials**; the owner should reconcile them.
- Pricing communication template: *"The evidence-room pilot is a fixed-fee, bounded scope. The range depends on one workflow, number of environments and whether your reviewer joins. Nothing is billed until the scope, data handling and deliverables are agreed in writing. I can send a one-page scope after a 30-minute call."*

---

## 4. The evidence-room package (what the customer actually receives)

**Definition:** an evidence room is a self-contained, offline-checkable kit that lets a named reviewer verify a bundle without trusting QAT's dashboard, a server or an account. The existing `qat evidence-room export` ([EVIDENCE_ROOM.md](../EVIDENCE_ROOM.md)) writes a directory containing the proof, pinned public key, binary, WASM verifier, offline `verify.html`, SHA256SUMS and README; `verify` recomputes checksums and rejects a `verify.html` with external URLs. That is the seed. **For Aegis preview bundles, test the export/verify flow at preflight; the current docs describe Sijill proofs and the Aegis bundle is a newer object.**

**Paid pilot package (Tier 2) — deliverables list:**

1. **Scope & authorization brief** — workflow, action command(s), effect classes, policy intent, success criteria, what is out of scope, named customer owner, security contact, data classification.
2. **Evidence map & threat model delta** — what evidence exists today, who must trust it, what the reviewer would need; assets/actors/boundaries/failure modes.
3. **Working evidence path** — Aegis trial → effect policy → allowed commit / blocked attempt → signed bundle; optionally Probe/Oracle/Compose where in scope; policy files and commands in a repo folder the customer keeps.
4. **Real evidence bundles** — 2–5 agreed test actions, including at least one negative case; pinned ledger key (customer-held where possible); no previews of secrets; each bundle accompanied by a verification report and a caveat sheet.
5. **Offline evidence-room kit(s)** — self-contained directory per bundle with checksums and instructions; verify on a machine with no network; reviewer walkthrough.
6. **Runbook** — generate, store, export, verify, rotate keys (if applicable), retain, delete; known failure modes; escalation.
7. **Findings memo** — what works, what does not, what the evidence does/doesn't prove, residual risks, defects, prioritized backlog, and a clear recommendation (proceed / fix / stop).
8. **Readout + 30-day follow-up** — 60–90 minutes with owner and reviewer; written decision log; optional (with written consent) an anonymised public case study or negative result.
9. **Handover** — all commands, artefacts, assumptions, unresolved risks and owners in one index.

**Explicit exclusions (repeat in every SOW):** no legal, tax, audit, compliance or insurance advice; no certification or audit opinion; no guarantee of security, completeness, correctness of policy or absence of side effects; no production cutover unless separately contracted; no 24/7 support or SLA unless separately staffed; no custom typed-effect adapter beyond agreed scope; no testing of third-party systems without written authorization; no CVE/CNA/severity authority; no regulatory filing; no indemnity beyond what counsel agrees; no use of customer data for training; no sale/reuse of customer data; no customer logo/name without written permission.

**What success looks like for the customer:** their reviewer can verify a bundle offline and explain what it proves; they can name the effect classes covered and the ones not covered; they have a runbook and a gap list; they can decide whether to proceed to a production-readiness review. **What success is not:** a demo that makes a room say "cool"; a logo; a "badge"; a 100-page report nobody reads.

---

## 5. Data handling and privacy (default plan, subject to counsel)

**Default posture:** process in the **customer's environment wherever possible**; use **synthetic data** first; turn **previews off**; exclude secrets; transfer the minimum; record the agreement. Do not claim compliance with GDPR, PDPL or any other regime; the customer's counsel and ours decide what is contractually required.

| Step | What we do | What the customer provides | Evidence/record |
|---|---|---|---|
| **Before** | NDA (mutual); scope/authorization brief; data classification; decide environment (customer-hosted / customer-approved VM / QAT lab); if personal data is involved, DPA and transfer assessment are required before any transfer; name security contact; agree retention, deletion and incident-notification terms | Named contacts; data classification; authorization; lawful basis if personal data; reviewer availability; test data | Signed NDA/scope; data-handling annex; authorization letter |
| **During** | Least privilege; no standing access; no production data by default; previews disabled; use customer-approved accounts/keys; store artefacts in an agreed folder; avoid screen recording; do not paste customer content into unrelated AI tools; no training on customer data | Environment access; isolated test workspace; sanitised fixtures; change window | Access log; artefact inventory; incident log |
| **Evidence creation** | Aegis bundles contain file/content digests and signed metadata; previews are opt-in and can leak secrets, so they are off unless explicitly approved; exclude `.env`, keys, credentials and build artifacts; never share the QAT home or private keys | Confirmation of excluded paths; key-pinning recipient; reviewer identity | Bundle manifests; SHA256SUMS; verification reports |
| **Offline kit** | Self-contained kit; no external URLs in `verify.html`; pinned public key delivered out of band; checksums | Reviewer's machine; key fingerprint communicated through a second channel | Kit inventory; reviewer confirmation |
| **After** | Deliver; default retention **30 days** after final delivery unless a different period is agreed in writing; delete/return on request; written deletion confirmation; no public case study/logo without written consent; anonymise quotations | Confirmation of retention/consent; deletion request if any | Deletion record; publication consent |
| **Incident** | Notify the customer promptly under the agreed contract; preserve evidence; contain; cooperate with the customer's investigation; no public attribution without consent unless legally required; legal/regulatory notifications are the customer's and counsel's decision | Security contact; escalation path | Incident record; timeline; corrective actions |

**Data-residency options (deployment-specific — do not generalise):**

1. **Customer-hosted / customer cloud:** the bundle and source data stay in the customer's environment; QAT receives only what the customer chooses to share (e.g., a sanitised bundle); QAT may not touch raw data. This is the strongest residency option and the default preference.
2. **Customer-approved isolated VM/server in a named region:** data stays in that region; QAT accesses through customer-controlled identities; retention/deletion per contract.
3. **QAT lab in Aqaba:** data is transferred to Jordan; requires DPA/transfer assessment for EU/UK personal data and a clear data-classification limit; no classified/government data; local counsel review before any data arrives. **Do not claim "data stays in Jordan" for this option unless it does; it obviously does not for customer-hosted deployments elsewhere.**

**Legal cautions:**
- **GDPR (EU/UK):** if personal data is processed, a written controller–processor agreement is required (Art. 28 GDPR), plus transfer mechanisms (e.g., SCCs with a transfer impact assessment) if data leaves the EEA/UK; whether an adequacy decision applies is a legal question — **do not assert it**. Cite: [Regulation (EU) 2016/679](https://eur-lex.europa.eu/eli/reg/2016/679/oj) (GDPR). UK GDPR/DPA 2018 applies separately; get UK counsel if relevant.
- **Jordan PDPL (No. 24 of 2023):** in force; cross-border transfer and controller obligations need local counsel. Research memo (with links): [research/06](../../research/06-strategy-and-moat.md). Do not claim Jordan is a blanket localisation regime; do not claim "data stays in Jordan" unless the deployment does.
- **Jordan cloud policy / ASEZA:** data classification and government-cloud rules may apply to public-sector data; review with local counsel before any government engagement or hosting claim. [AQABA.md](AQABA.md) and [research/06](../../research/06-strategy-and-moat.md) are starting points, not legal advice.
- **Sector rules:** health/financial data may have stricter rules (e.g., DORA for EU financial entities, sector regulators, HIPAA in the US if applicable). **Do not claim HIPAA/PCI/DORA compliance.** Ask the customer's compliance team to define the constraints.
- **No model training; no sale of data; no use of customer data to improve QAT** unless a separate written agreement says otherwise (default: no).
- **Subprocessors:** maintain a list before any engagement (email/hosting/storage/accounting/counsel); add only with customer notice as required; none are approved yet for a hosted service — the pilot is services delivered from GitHub/local machines, and the list must be agreed in writing. Do not process customer data in personal accounts or unapproved tools.

---

## 6. Procurement-readiness artefact checklist (honest status)

**Status key:** Exists (in tree/public), Partial (some evidence, gaps), Missing (not created), Not claimed (do not assert). This is a plan; nothing below is a certification.

| # | Artefact | Status on 2026-12-27 | Needed for | Owner / next step |
|---|---|---|---|---|
| 1 | Mutual NDA / confidentiality terms | **Missing** | Any discovery beyond public info | Counsel; template |
| 2 | Pilot agreement / SOW / authorization letter | **Missing** | Any paid engagement or third-party target | Counsel; template with scope/exclusions |
| 3 | Security whitepaper + Aegis threat model | **Partial**: [THREAT_MODEL.md](../THREAT_MODEL.md), [AEGIS_ARCHITECTURE.md](../AEGIS_ARCHITECTURE.md), [AEGIS_CLAIMS.md](../AEGIS_CLAIMS.md) | Security review | Write a 2-page Aegis-specific threat model addendum; include trust boundaries |
| 4 | Security questionnaire answers | **Missing** | Enterprise security review | Build from threat model/SBOM/controls; be honest about gaps |
| 5 | Data-protection addendum / DPA (if personal data) | **Missing** | EU/UK or personal-data pilots | Counsel; do not use customer data before signed |
| 6 | Subprocessor list | **Missing** | Procurement/vendor review | Draft list; no unapproved tools for customer data |
| 7 | Incident response plan + security contact | **Missing** (SECURITY.md exists for vulnerability reports) | Every pilot | Write plan; named contact; test tabletop |
| 8 | Privacy notice for pilots | **Partial**: [PRIVACY.md](../PRIVACY.md) is product privacy; pilot notice missing | Data collection | Counsel; align with DPA |
| 9 | External security audit / assessment | **Missing** | Enterprise production claims | Scope and budget after launch; publish with consent |
| 10 | Penetration test report | **Missing** (internal red-team report only: [research/08](../../research/08-aegis-redteam.md)) | Security review | External pen test; disclose scope; not a guarantee |
| 11 | SBOM per artefact | **Partial**: CycloneDX 1.5 Rust SBOM in `sbom/`; not Aegis preview/Flutter/JS | Supply-chain review | Generate per release/package; document gaps |
| 12 | Release signing and build provenance | **Missing** for QAT release artefacts | Supply-chain review | Sigstore/SLSA; publish attestations; pin action SHA |
| 13 | Reproducible build statement | **Missing**: [HERMETIC.md](../HERMETIC.md) says not bit-for-bit reproducible | High-assurance supply chain | Vendor/pinned builder; independent rebuild |
| 14 | Key management / HSM / key rotation / ceremony | **Partial**: software Ed25519; TPM presence reported, hardware attestation not performed; [PRIVACY.md](../PRIVACY.md) | Custody-sensitive deployments | Key ceremony design; HSM option; rotation/revocation |
| 15 | SSO / RBAC / multi-tenant controls | **Missing** ([ENTERPRISE.md](../ENTERPRISE.md) says not shipped) | Platform/OEM production | Roadmap after pilots; do not imply today |
| 16 | Audit logging of admin/release access | **Partial**: GitHub audit/controls depend on owner settings | Enterprise review | Enable org controls/2FA; document; see [GITHUB_UNLOCK.md](GITHUB_UNLOCK.md) |
| 17 | Retention / legal hold / WORM / backup | **Missing** as a service; local evidence-room export only | Regulated records | Define retention/backup policy; customer-controlled storage preferred |
| 18 | SLA / support terms | **Missing**; retainer hypothesis only | Production | Staff/define before selling; no 24/7 claim |
| 19 | BCP / disaster recovery | **Missing** | Enterprise review | Write plan; solo-founder key-person risk disclosed |
| 20 | External/independent verifier implementation | **Missing** | Evidence acceptance | Fund/bounty a second-language verifier; publish parity |
| 21 | SOC 2 readiness / report | **Not started**; no report | Enterprise procurement | Scope after external audit; SOC 2 is an attestation, not a certificate — [AICPA](https://www.aicpa.com/resources/download/aicpa-exposure-drafts-proposed-2027-soc-2-trust-services-criteria-and-description-criteria) |
| 22 | ISO/IEC 27001 / ISO/IEC 42001 | **None**; no certification claimed | Regulated/global procurement | Later; ISO 42001 is an AI management-system standard, not a product certificate — [ISO](https://www.iso.org/standard/81230.html) |
| 23 | Regulatory mapping (EU AI Act Art. 12, DORA, NIST AI RMF) | **Research only**: [research/06](../../research/06-strategy-and-moat.md), [OWASP_MAPPING.md](../OWASP_MAPPING.md) | Customer's compliance team | Mapping document with caveats; no "compliant" claim |
| 24 | Export-control / sanctions screening | **Missing** | Defense/gov/dual-use | Counsel; screen customers/end-use; no classified data |
| 25 | Insurance (cyber/professional liability) | **None** | Enterprise procurement | Disclose none; consider after first paid pilots; do not call a pilot insured |
| 26 | Customer references / case studies | **None** | Sales | Only after real pilots and written consent; anonymised if requested |
| 27 | Contracting entity / registration / tax | **Not asserted here** (STEADYWORK, Aqaba; brand info only) | Signing contracts/invoices | Owner + counsel/accountant verify entity, registration, invoicing, taxes before quotes |
| 28 | Accessible/archived evidence formats | **Partial**: offline kit + SHA256SUMS; Aegis compatibility to test | Long-term review | Test on clean machine; add Aegis bundle archive format |
| 29 | Vulnerability disclosure/advisory process | **Partial**: [SECURITY.md](../../SECURITY.md); advisory publication not defined | Security review | Define timelines/advisory policy; no CNA claim |
| 30 | Employee/contractor security & confidentiality | **Missing** | Enterprise vendor review | Contractors/agents bound by confidentiality; no customer data in unapproved AI tools |

**Minimum before the first paid Tier 1:** items 1, 2, 3 (or a scoped note), 7 (contact), 9/10 disclosed as absent, 25 disclosed, 27 confirmed, and a written "what we do not claim" page. **Minimum before any Tier 3 or production:** external audit/pen test, SBOM/provenance, key ceremony, DPA, incident/BCP, references, SSO/RBAC roadmap, and customer's independent review.

**How to answer "Are you SOC 2 / ISO 27001 / GDPR compliant?"** *"No SOC 2 report, no ISO certification and no compliance attestation today. We can describe our controls and gaps; for this pilot, your security team should review the scope and the open-source evidence directly. A DPA is required before any personal data and is being prepared with counsel. We would rather lose a deal than imply a certification we do not have."*

---

## 7. Public-sector, defense and sovereign positioning (regional and international)

**What "sovereign" can honestly mean for QAT:** a **data-sovereign deployment option** plus a **neutral, bilingual operating base** — not legal sovereignty, not immunity, not a government programme. Use "data-sovereign deployment" only for a specific deployment that keeps data in the agreed jurisdiction; use "sovereign" in a headline only after counsel approves and the deployment is real.

**Aqaba / Jordan (base):**
- Stable base, Arabic/English, UTC+3 bridging Gulf/EU/US working hours; local operator bench potential; STEADYWORK/Aqaba story ([AQABA.md](AQABA.md), [research/06](../../research/06-strategy-and-moat.md)).
- **Jordan PDPL No. 24 of 2023** and the NCSC cloud-computing policy require local counsel review; data-classification rules (including government cloud) may constrain public-sector work; do not generalise to "all data must stay in Jordan". (Starting points: [research/06](../../research/06-strategy-and-moat.md) with primary links; verify current law with Jordan counsel.)
- ASEZA/Aqaba Digital Hub: a possible custody/witness pilot location; no claim of incentives, free-zone status, government backing or sovereign immunity until documented.
- **No government endorsement, no "approved vendor" status, no security clearance, no classified data.** Any public-sector work goes through official procurement channels or a prime, with counsel and screening.

**Europe (EU/UK):**
- **GDPR** (Regulation (EU) 2016/679; UK GDPR/DPA 2018): controller/processor duties, DPA (Art. 28), transfer mechanism; no adequacy assertion.
- **EU AI Act** (Regulation (EU) 2024/1689): Art. 12 record-keeping applies to high-risk AI systems; most agent workflows are not automatically high-risk, and the high-risk timetable has been adjusted by the 2026 Digital Omnibus (see [research/06](../../research/06-strategy-and-moat.md); verify with counsel). **Do not sell "AI Act compliant", "CE marked" or "deadline panic".** The honest value: evidence that helps a customer's own compliance, audit and incident functions.
- **DORA** (Regulation (EU) 2022/2554) for EU financial entities: logging/tamper-evidence and audit access are relevant to operational resilience; again, mapping only, not compliance. Cite: [DORA](https://eur-lex.europa.eu/eli/reg/2022/2554/oj).
- Deployment: customer-hosted in the EU (preferred) so data can stay in the customer's environment; if QAT processes data in Jordan, the DPA/transfer analysis must be done before data moves.
- **UK:** UK GDPR/DPA 2018; no UK government endorsement; no "UK AI assurance" claim.

**United States:**
- **NIST AI RMF** (voluntary) and the **NIST Generative AI Profile** (NIST AI 600-1) as a shared vocabulary for risk/governance; a mapping, not a certification. [NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework) · [NIST AI 600-1](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence).
- **No FedRAMP authorization, no government endorsement, no "federal-ready" claim.** Federal/state procurement goes through official channels and usually a prime/partner; expect FAR/DFARS and security requirements we do not meet today.
- **Defense:** work via primes; no classified data; no ITAR/EAR claims; export-control and facility/clearance requirements are counsel's call. If cleared personnel/facility is required, we cannot prime.
- Health: **do not claim HIPAA compliance**; a customer's BAA/compliance team decides; we would need counsel and a covered-entity analysis before any PHI.

**MENA (beyond Jordan):**
- Saudi Arabia (SDAIA/PDPL), UAE (PDPL), and other regimes have data-protection/cloud rules; **do not claim compliance with any of them.** Bilingual bench and data-sovereign deployment options are the honest differentiators; local partners/counsel are required. Existing [ENTERPRISE.md](../ENTERPRISE.md) mentions SDAIA/UAE/Jordan PDPL and NIST mapping; treat that as a research/mapping ambition, not a certification, and align language before outreach.

**Positioning copy (approved-safe):**

> QAT Aegis is an open-source evidence layer for agent actions, built by STEADYWORK in Aqaba, Jordan. We offer bounded evidence-room pilots and integration services around the open core. We do not claim certification, an audit opinion, legal compliance, government endorsement, security clearance or insurance. Where data residency matters, we prefer deployment in your environment; we will not claim data stays in a country unless the deployment actually does.

**Avoid:** "digital Switzerland", "sovereign immunity", "government-backed", "national champion", "approved by [ministry/agency]", "security clearance", "classified", "sovereign cloud certified", "data stays in Jordan" (unless a specific deployment does), "compliant with [law]" and "EU AI Act ready".

---

## 8. Institutional pull strategies (build demand without fake endorsements)

| Channel | What we can legitimately do | What we must not do | Artefact / metric |
|---|---|---|---|
| **Universities / hackathons** (Aqaba, Amman, regional, diaspora) | Offer a real challenge: "break the receipt" or "build an independent verifier"; provide vectors, attack range, office hours; prize is recognition/a small honorarium if funded; publish results | Claim a university partnership/MoU before signed; require students to cite QAT; use students as free labour for marketing; fake judges | Challenge page; submissions; verifier prototypes; at least one external report; permission for names |
| **Standards / IETF** | Human-authored DISPATCH problem statement; publish vectors; ask for feedback; contribute mappings (SCITT/COSE, RFC 3161) with tests | Claim IETF standard/endorsement; post to SCITT list; automate list posts; pretend a draft is adopted | DISPATCH feedback; implementer interest; mapping note; no "standard" claim |
| **Red-team community** | Publish attack-range harness and invite cases; responsible disclosure; credit reporters with consent; publish negative results | Pay for fake findings; hide unfixed issues; encourage attacks on third parties; promise a bounty we cannot fund | New cases; external report; remediation log; public credit |
| **Design-partner network** | 2–3 bounded pilots with written consent; publish anonymised results; ask for a technical review, not a testimonial | Imply endorsement/partnership; use logos without permission; manufacture "case studies"; hide a failed pilot | Signed scope; findings; reference permission; paid conversion |
| **Insurers / brokers / auditors** (later) | Listen to what evidence they would use; map fields; invite an evidence-format review; explore an MOU only when real | Call a pilot "insured"/"underwritten"; sell certification; underwrite risk; claim an insurer partnership without a signed agreement | Interview notes; evidence-format feedback; MOU only if signed |
| **Public sector** | Official RFI/procurement responses; sandbox/innovation programmes through official portals; partner with a prime; local counsel | Informal lobbying; gifts; personal emails to officials with confidential info; claim government endorsement; classify data improperly | Registered opportunities; compliance matrix; pilot via official contract |
| **Events** | Technical talks, demos, office hours; follow up within 48h with consent; share slides/artefacts | Claim speaking slots/booths not booked; badge-scan and spam; pressure sales | Talk/abstract; attendee follow-ups; measured meetings |
| **Open-source contributors** | Good first issues, conformance vectors, adapter PRs, review; credit contributors; maintainer pathway | Pay for stars; fake contributors; claim "community" when it's one person | External PRs/commits; reviewers; independent verifier; maintainers |
| **Think tanks / policy** | Brief on evidence standards; share non-confidential research; respond to consultations | Claim affiliation/endorsement; present research as consensus | Briefings; citations; no logo use without consent |

**Kill the old "institution" instincts:** do not create an "Agent Evidence Alliance" or a "QAT Verified" certificate before there is real multi-party demand; the strategy memo recommends killing those. ([research/06](../../research/06-strategy-and-moat.md).)

---

## 9. Outreach sequences (owner-executed; no automation, no mass mail)

**Account list rules:** 10–20 accounts per sprint from public sources (company site, public role, public repo, conference list). No purchased/scraped personal data; no personal email addresses from data brokers; no mass BCC; no automated sequences; respect do-not-contact and anti-spam law; if EU/UK, be ready to explain legitimate-interest basis or use consent; no contact with sanctioned parties; no gifts; no contact with people who opted out. Keep one row per contact in a simple CRM/sheet: name, role, company, source, date, consent basis, messages, outcome, next step, opt-out.

**Sequences by channel:**

### 9.1 Warm intro (best)

Ask a mutual contact for permission to send a **one-paragraph** intro; give them a forwardable blurb; no attachments; if the contact prefers, they introduce. Never ask for a "good word"; ask for a 30-minute technical review/pilot conversation.

**Forwardable blurb:**

> QAT Aegis is an open-source evidence layer for agent actions: a bounded trial, an effect diff, a policy verdict and an offline-verifiable receipt. We are running a few evidence-room pilots around one workflow and looking for a technical reviewer, not a buyer. Happy to share the claim ledger and a sample bundle; no endorsement needed.

### 9.2 Email (from an owner-controlled account only; owner signs)

**Subject:** `Evidence room for one agent workflow — 30-minute review?`

```text
Hi [Name],

I’m [Yousof] at STEADYWORK in Aqaba. We built QAT Aegis, an open-source layer that runs one agent action in a confined trial, records the real file effects, applies a policy and produces a receipt a third party can verify offline. It is a research preview: not audited, not production-ready, and no customer claims.

[Personal line: why this workflow/audience is relevant to you — one sentence, specific and true.]

We are looking for two or three technical reviewers for a bounded evidence-room pilot around one consequential workflow. The ask is a 30-minute conversation about where your agent actions are audited today and what evidence your reviewer would actually accept. If it is not relevant, a one-line “no” is fine.

Claim ledger and limits: [link]. I can send a one-page scope after we talk.

[Yousof]
[role, STEADYWORK, Aqaba]
[contact]
```

**Rules:** ≤150 words; one ask; one link; no attachments unless requested; no hype/adjectives; no competitor mention; no invented familiarity ("I loved your post" only if true); no fake urgency; follow up **once** after 4–6 business days; easy opt-out; stop if no response; log.

**Follow-up (once, day 4–6):**

```text
Hi [Name] — one follow-up on the evidence-room review. If it is not a priority, I will close the loop; if a 30-minute look at the claim ledger and a sample bundle would be useful, I can send them. Either way, thanks for the time.
```

**Stop/opt-out:** honour within one business day; record; don't re-add. If asked "not now, revisit next quarter", ask permission before adding to a quarterly note.

### 9.3 LinkedIn (owner posts/connects; no scraping/automation)

- Check LinkedIn's terms and limits; no bots, no automated connection requests, no scraped lists, no buying leads. Use the owner's real account and profile. One tailored connection note; no pitch deck; no mass messaging.
- **Connection note (≤300 chars):** `Hi [Name] — I work on QAT Aegis, an open-source evidence layer for agent actions. You lead [specific area]. Would a 30-minute technical review of our claim ledger be useful? No pitch; I’d value your critique.`
- **Post outline (owner):** the gap (logs vs effects); one concrete limit (files-only, trusted recorder); one proof point (Lens/25-case range, self-run); one ask (reviewers/design partners); link to claim ledger and Lens. No "DM me for a demo"; no fake customer quote; no competitor names. Reply to comments; don't ask for engagement.
- **Do not** connect with people solely to extract data; do not use personal data for unrelated outreach; do not automate likes/comments.

### 9.4 Events and community

- Target: IETF/security/agent-safety events, Aqaba/Amman/MENA tech and university events, financial-sector innovation days, standards workshops. Verify dates/speaking slots before claiming anything.
- Pre-event: identify 5–10 relevant sessions/people from the public programme; no spam to all attendees. At-event: one question at a relevant talk; a 1:1 conversation; share a one-page brief or QR to the claim ledger; do not badge-scan without consent. Post-event: follow up within 48h, one message, opt-out, log.
- No booth claims unless booked; no "official partner" language; no pocketing of attendee data.

### 9.5 Public sector / defense

- **Route:** official RFI/tender/procurement portals; a registered prime/partner; local counsel; security/compliance team. Do not cold-email officials with confidential info; do not offer gifts; no informal "pilot" that violates procurement rules.
- **RFI response outline (1–2 pages):** problem (portable evidence for agent actions); what QAT does and does not claim; deployment/data-residency options; security posture and gaps; what a pilot would test; openness (Apache-2.0); references (none yet — say so); independent review status (none — say so); team/entity; contact; annexes (claim ledger, threat model, SBOM, roadmap).
- **Capability statement:** use the four tiers; no "certified/cleared/approved"; include an explicit "we do not claim" section. If a solicitation requires a certification we lack, no-bid rather than stretch.
- **Defense:** work through a prime; no classified data; no ITAR/EAR claims; no clearance; export-control screening; named facility/personnel only if real.

### 9.6 OEM / platform partnership

- Start with a **technical** ask: evidence sidecar around one API/tool class; a 4-week design spike; agree data boundaries; no co-marketing before a contract. Do not claim "OEM partner" before a signed agreement. Do not use their logo/name without written permission. Do not ask them to endorse; ask for a test.

---

## 10. Qualification, pilot metrics and kill criteria

**Qualification questions (use in the first call):**
1. What is the one agent action whose effect you would need to prove to a third party?
2. Where does the effect live — files, APIs, messages, money, a screen — and where is the evidence today?
3. Who would have to trust it, and what would make them refuse to rely on it?
4. What decision or deadline is this connected to (audit, incident, renewal, procurement, insurer, board)?
5. Who owns the workflow, who owns security/legal, and who signs?
6. What data classification and residency constraints apply?
7. What would a successful pilot change in a real decision, and what would make you stop?
8. Budget range and procurement path (even if "no budget yet") — do not push; qualify honestly.

**Lead stages:** Target → Conversation → Qualified → Scoped (SOW/NDA) → Paid Tier 1/2 → Evidence room delivered → Independent review/decision → Tier 3 or stop. Every stage has an owner, a date and a next action; no "verbal yes" counted as revenue.

**Pilot success metrics (customer-facing scorecard):**

| Metric | Target hypothesis | How measured | Honest caveat |
|---|---|---|---|
| Time to first verified bundle | ≤5 business days from environment access | Date/time log | Depends on environment/policy |
| Offline verification by the customer's reviewer | Passes on a clean machine, no network | Reviewer confirms with pinned key | Requires key exchanged out of band |
| Coverage statement agreed | Named effect classes + explicit gaps | Signed scope | v0 is files-only |
| False blocks on the agreed test tasks | Measured, reported; no target until baseline | Task log | Conservative default may block legitimate work |
| Findings addressed | All critical findings fixed or formally accepted | Issue tracker | Some gaps are design limits |
| Reviewer acceptance | Reviewer can state what the evidence proves and does not | Written review | Not an audit or certification |
| Decision | Proceed to production readiness / fix / stop | Decision log | "Stop" is a valid success |
| Paid conversion | Tier 2 → Tier 3 or retainer | Invoice | No revenue exists yet |
| Reference permission | Written consent for anonymised case study | Consent record | Never a condition of discount |

**Kill criteria (pipeline):** no third party who needs the evidence; the evidence would not change a decision; security/legal cannot agree on data handling; no executive sponsor; customer needs certification/audit opinion we cannot provide; product/service cost exceeds price; external review finds a critical issue; customer wants to test third-party systems without authorization; customer asks us to disparage a competitor or inflate claims. Stop and document; do not chase.

**What would validate the wedge (6–12 months, targets not promises):** 2 paid evidence-room pilots; 1 independent technical review; 1 external red-team engagement; 1 independent verifier prototype; at least one customer reviewer who accepts a bundle for a real internal decision; 2–3 anonymised case studies with written consent; 1 procurement-ready artefact pack. **Revenue is zero today; do not publish forecasts as facts.**

---

## 11. Ethical, legal and no-overclaim guardrails

**Non-negotiables:**

1. **Authorization first.** No testing, scanning, probing or red-teaming any third-party system without written authorization; local fixtures only. No exploit generation; no offensive defaults; no jailbreak playbooks.
2. **No impersonation.** Do not pose as a government, regulator, standards body, university, customer, auditor, insurer or competitor; do not use their logos/names without permission; do not fabricate affiliations or credentials.
3. **No fake anything.** No fabricated customers, pilots, revenue, audits, certifications, benchmarks, quotes, endorsements, partnerships, government ties, security clearances, insurance, legal opinions or case studies. No "QAT Verified" badge.
4. **No competitor smear or FUD.** No "joke", "scam", "snake oil", "fake" narratives about other projects/people; no personal attacks; no harassment; no review bombing. Compare categories with primary sources; offer fair tests; do not claim "better than X" without a pre-registered head-to-head.
5. **No bots, no vote/engagement manipulation.** No fake accounts, sockpuppets, bought stars/reviews, engagement pods, mass DMs, scraped lead lists, or automated social posting. Respect platform rules and anti-spam law.
6. **No bribery or improper influence.** No gifts, hospitality, kickbacks or facilitation payments to public officials or procurement staff; comply with anti-bribery law (e.g., FCPA/UK Bribery Act/Jordan anti-corruption rules) and the customer's policies; no unregistered lobbying; use official procurement channels.
7. **Data minimization and privacy.** Default to synthetic/customer-hosted data; previews off; no secrets; no personal data without DPA/transfer analysis; no model training; no sale; retention/deletion agreed; subprocessors disclosed; no personal consumer email/drive accounts for customer data.
8. **Export control and sanctions.** Screen customers/end-use; no classified or export-controlled data; no defense work without counsel and proper agreements; do not claim clearances/facilities we do not have.
9. **No compliance/audit/insurance overclaim.** Not certified, not audited (internal red team only), not SOC 2, not ISO 27001/42001, not HIPAA, not FedRAMP, not GDPR "compliant" (we can support a controller's obligations only with a DPA and counsel), not "EU AI Act compliant", not "insured", not "government-approved", not "security-cleared".
10. **Truthful pricing and scoping.** No hidden fees, no success fee tied to compliance/audit/insurance, no pressure tactics, no fake scarcity, no bait-and-switch; written scope/exclusions; invoice only after contract; no revenue/ARR claims.
11. **Conflicts and independence.** Disclose any funding/relationship that could affect an evaluation; do not grade our own audit; do not pay for positive reviews; keep external reviewers independent.
12. **Public interest and humility.** Publish failures/negative results where safe and consented; correct errors; do not use fear to sell; do not claim "the only", "first", "revolutionary", "unbreakable", "world-class", "enterprise-ready" or "production-ready".

**Do-say / don't-say:**

| Don't say | Say instead |
|---|---|
| "Audited / certified / compliant" | "No external audit or certification yet; internal red team only. Here are the limits." |
| "Production-ready / enterprise-ready" | "Research preview; not a production boundary. A Tier 3 readiness engagement can prepare one workflow for your review." |
| "Sovereign / data stays in Jordan" | "Data-sovereign deployment option; customer-hosted preferred. Data location depends on the deployment and contract." |
| "Government-approved / cleared" | "No government endorsement or security clearance. Public-sector work would go through official procurement or a prime." |
| "Unbreakable / secure" | "Tamper-evident under a stated trust model; the recorder/host is trusted; external anchors are not shipped." |
| "SCITT-compliant / IETF standard" | "Personal draft; not an IETF submission; SCITT is related work/possible anchor. DISPATCH is the current IETF route." |
| "Insured / underwritten" | "No insurance product; no insurer partnership. Evidence-format conversations only after external audit." |
| "Beats [competitor]" | "We have not run a head-to-head. The object differs from observability/guardrails/sandboxes/provenance; here is a fair evaluation protocol." |

**Escalation:** legal/regulatory/procurement questions → owner + counsel; security incident → incident plan + customer contact; press → owner; ethics concern → owner; do not improvise.

---

## 12. Immediate next steps (next 30 days; see LAUNCH_MECHANICS §8 for the full plan)

1. **Reconcile collateral** before any outreach: revise/retire "Sovereign Compliance Attestation" and "from $" placeholders in [ENTERPRISE.md](../ENTERPRISE.md); align [BUSINESS_MODEL.md](BUSINESS_MODEL.md) and [DESIGN_PARTNERS.md](DESIGN_PARTNERS.md) with this offer; do not quote conflicting prices. (Owner; this file did not edit them.)
2. **Counsel pass:** NDA, pilot agreement, data-handling/DPA, authorization letter, "what we do not claim" page; confirm contracting entity/invoicing. (Owner + counsel.)
3. **Evidence-room kit test:** run `qat evidence-room export/verify` on an Aegis bundle on a clean offline machine; document the exact commands; if unsupported, deliver an equivalent kit and label it. (Engineering.)
4. **Security questionnaire + threat model addendum** from [THREAT_MODEL.md](../THREAT_MODEL.md), [AEGIS_ARCHITECTURE.md](../AEGIS_ARCHITECTURE.md), [HERMETIC.md](../HERMETIC.md), [AEGIS_CLAIMS.md](../AEGIS_CLAIMS.md). (Security + owner.)
5. **List 10–20 target accounts** from public sources: gateway/harness, red-team/AI-safety labs, 2–3 regulated discovery prospects, 1–2 regional/university contacts. No scraped lists; log source. (Owner.)
6. **Warm intros first:** ask 5 trusted contacts for a 30-minute technical review (not a sale); do not coordinate social engagement or HN votes. (Owner.)
7. **Run 5–8 discovery conversations** (Tier 0) using the qualification questions; do not pitch Tier 3; record honest notes; decide whether any Tier 1/2 is worth quoting. (Owner.)
8. **Quote at most 2 Tier 1/2 pilots** after NDA/scope; no revenue recognition until paid; track hours/cost from day one. (Owner.)
9. **After any paid pilot:** write the case study/negative result with written consent; update this pricing/offer from actual cost and conversion data; re-score the ICP.
10. **Kill or re-scope** if 10 discovery calls produce no third party who needs the evidence, or if security/legal cannot agree on a pilot.

---

## 13. Sources and legal starting points (accessed 2026-12-27; not legal advice)

- **EU AI Act** — [Regulation (EU) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj); [Article 12 record-keeping (service desk)](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-12); consolidated text with amendments at EUR-Lex. Timing/Omnibus analysis: [research/06](../../research/06-strategy-and-moat.md) (verify current dates with counsel).
- **DORA** — [Regulation (EU) 2022/2554](https://eur-lex.europa.eu/eli/reg/2022/2554/oj); logging/audit analysis in [research/06](../../research/06-strategy-and-moat.md).
- **GDPR** — [Regulation (EU) 2016/679](https://eur-lex.europa.eu/eli/reg/2016/679/oj) (Art. 28 processor contract; Chapter V transfers).
- **NIST AI RMF** — [AI RMF](https://www.nist.gov/itl/ai-risk-management-framework); [Generative AI Profile (NIST AI 600-1)](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence).
- **ISO/IEC 42001** — [ISO/IEC 42001:2023](https://www.iso.org/standard/81230.html) (AI management systems; EN ISO/IEC 42001:2026 adoption noted in standards catalogues); **not** a QAT certification.
- **SOC 2 / AICPA** — [AICPA Trust Services Criteria / proposed 2027 revisions](https://www.aicpa.com/resources/download/aicpa-exposure-drafts-proposed-2027-soc-2-trust-services-criteria-and-description-criteria); SOC 2 is an attestation report, not a certificate; no report exists.
- **Jordan PDPL / cloud policy / ASEZA** — starting points and primary links in [research/06](../../research/06-strategy-and-moat.md) and [AQABA.md](AQABA.md); confirm with Jordan counsel; the NCSC cloud policy data-classification rules matter for public-sector data.
- **Export controls / anti-corruption** — apply U.S. (EAR/ITAR, FCPA), EU, UK (Bribery Act) and Jordanian law as applicable; obtain counsel; no classified data; no gifts to officials. This document does not provide legal advice.
- **Internal:** [AEGIS_CLAIMS.md](../AEGIS_CLAIMS.md), [DESIGN_PARTNERS.md](DESIGN_PARTNERS.md), [BUSINESS_MODEL.md](BUSINESS_MODEL.md), [AQABA.md](AQABA.md), [ENTERPRISE.md](../ENTERPRISE.md), [EVIDENCE_ROOM.md](../EVIDENCE_ROOM.md), [THREAT_MODEL.md](../THREAT_MODEL.md), [HERMETIC.md](../HERMETIC.md), [strategy memo](../../research/06-strategy-and-moat.md), [LAUNCH_MECHANICS.md](LAUNCH_MECHANICS.md) §3 (category map) and §8 (30/60/90 plan).

**Last honesty check:** no customer, pilot, revenue, audit, certification, government endorsement, security clearance, insurance or partnership exists. If any launch copy or outreach says otherwise, it is wrong and must be corrected before sending.
