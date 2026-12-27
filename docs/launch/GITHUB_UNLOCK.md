# GitHub unlock sheet

**Audit date:** 2026-12-27 · **Read-only access used for the audit:** a
separate GitHub account with read-only access to `Yousofalali/qat`

The repository is not blocked by missing code. It is blocked by distribution
and a few owner-only switches. This sheet separates what a script can do from
what needs the owner's account.

## Already on

- Public repo, Apache-2.0; Pages built from `/docs` at
  <https://yousofalali.github.io/qat/>.
- Issues enabled; wiki/projects enabled; community health 100%.
- 12 active workflows: CI, Release, Bench evidence, Evidence, Evidence verifier,
  IndexNow, opsec brand guard, public-tree guard, npm wrappers, MCP Registry,
  Windows goldens, Pages.
- Latest release v2.5.0 (2026-12-25); 13 topics; 32 open issues.

## Owner-only switches (dry-run script included)

Run the dry run first:

```powershell
pwsh -File scripts/github/unlock-repo.ps1
```

With an owner account, inspect the plan and apply:

```powershell
pwsh -File scripts/github/unlock-repo.ps1 -Apply
```

What it changes:

1. enables GitHub Discussions;
2. sets merge settings: squash/rebase only, delete branch on merge, auto-merge;
3. adds topics: `agent-receipts`, `mcp-security`, `sandbox`, `scitt`,
   `provenance`, `effect-gate`, `human-in-the-loop`, `agent-governance`;
4. enables vulnerability alerts, secret scanning and push protection;
5. attempts CodeQL default setup;
6. protects `main`: required checks, linear history, no force-push/deletion,
   conversation resolution. The required check names match the observed job
   names on main at audit time; re-check them if CI changes.

If the active `gh` account is not an admin, the script refuses to apply and
changes nothing. It never prints a token.

## Things no script should decide for the owner

- Publish v2.5.1 after the security fixes are verified and the 2.5.1 release
  assets are tested (the local `release/2.5.1` branch is ahead of main).
- Close or rebase the 26 open PRs after a triage; do not mass-close them.
- Enable GitHub Sponsors (requires owner onboarding; `.github/FUNDING.yml`
  already exists for the custom sponsorship page).
- Enable two-factor authentication enforcement, signed commits, or SSO.
- Submit the plugin/skill to third-party marketplaces (Claude plugin
  marketplace, `npx skills`, ECC, etc.) — these are public actions under the
  owner's identity.
- Any outreach, press, Anthropic contact, or insurance/partner conversation.

## The distribution unlocks that matter more than toggles

1. **Release 2.5.1 and the Aegis preview.** A tested fix sitting unpublished
   while the README points at v2.5.0 is a trust problem, not a version problem.
2. **QAT skill/plugin.** This tree now validates and installs as a Claude Code
   plugin (`qat@qat`) in an isolated test config. Add the install line to the
   README and submit to the marketplaces when the owner is ready.
3. **Gateway evidence sidecar.** A Busbar/Bifrost-compatible sidecar gives QAT
   a reason to exist in stacks that already have a gateway.
4. **Remote MCP (Streamable HTTP).** Open PR #22 is the bridge to remote MCP
   servers (Agent-Reach Cloud, hosted connectors). Without it, QAT only sees
   local stdio servers.
5. **Agent-manager and harness recipes.** Pane, T3 Code, ECC, Agent-Reach and
   reverse-api-engineer already have the users; QAT needs one-line recipes.
6. **A tutorial shaped for `build-your-own-x`.** A runnable "Build your own
   proof-of-effect ledger" is a contributor funnel that costs nothing and
   compounds.
7. **A real launch film and browser Lens.** Show a blocked action and an
   offline verification in 45 seconds. Do not lead with a 40 KB README.

## Release gate before any public "release" post

- [ ] CI green on the release commit (Windows + Linux + Python + wasm).
- [ ] Fresh-clone `qat aegis demo` and `qat aegis verify` pass.
- [ ] Browser Lens verifies the sample bundle and rejects the tampered twin.
- [ ] `claude plugin validate .` passes; isolated install succeeds.
- [ ] Red-team findings triaged; P0s fixed or explicitly documented.
- [ ] Claims register re-run; no unregistered numeric or "first/only"
  superlatives in README/press.
- [ ] No secrets or private paths in proofs, previews, or bundle.
- [ ] Owner has approved every external post, PR comment, email and press
  action.
