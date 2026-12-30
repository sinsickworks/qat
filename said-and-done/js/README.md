# qat-proof

**What your AI agent changed and did not say.**

```
npx qat-proof
```

Ten seconds, no agent needed: a small script does a job in a test folder and reports “I changed one file”. You see what the folder says.

Then your own agent, in your own folder:

```
npx qat-proof -- claude -p "Fix the typo in README.md"
```

```
  QAT       3 files changed. 1 not said.

  named     README.md          changed, 41 lines
  hinted    package.json       changed, 28 lines  only as “dependencies”
  not said  package-lock.json  changed, 812 → 930 lines
```

It works with every program that prints its report: `codex exec`, `gemini -p`, a script of yours.

## What it does

1. It notes every file in the folder: name, size, SHA-256. It also notes the branches, tags, settings and hooks of Git.
2. The agent works.
3. It notes everything again. The difference is what was done.
4. It reads the report with [fixed rules](https://github.com/Yousofalali/qat/blob/main/said-and-done/RULES.md), without a model. When the rules are in doubt, they decide for the agent.
5. It signs the result into a `.qat-proof`. The file holds the report, names, sizes and digests. No file contents.

`npx qat-proof verify <file>` checks such a record offline. The signatures are checked by the Rust verifier of QAT, compiled to WebAssembly; the comparison is made again from the record.

No account, no network, no dependency, no telemetry.

## What it does not do

- It sees files and Git. It does not see messages, payments or calls to other computers.
- It sees what changed while the agent worked. If you edit a file in the same minutes, your change is in the list too.
- It does not look into `node_modules` and [similar folders](https://github.com/Yousofalali/qat/blob/main/said-and-done/js/lib/snapshot.mjs). It tells you what was added there.
- A signature shows that a record was not changed afterwards. It does not show that the computer it was made on was honest.
- It has not been audited.

Apache-2.0. Part of [QAT](https://github.com/Yousofalali/qat), made in Aqaba, Jordan.
