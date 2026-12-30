# qat-proof

**What your AI agent changed and did not say.**

```
npx qat-proof
```

Ten seconds, no agent needed: a small script does a job in a test folder and reports “I changed one file”. You see what the folder says.

## Once, with your own agent

```
npx qat-proof -- claude -p "Fix the typo in README.md"
```

```
  QAT       3 files changed. 1 not said.

  said      README.md          changed, 41 lines
  hinted    package.json       changed, 28 lines  only as “dependencies”
  not said  package-lock.json  changed, 812 → 930 lines
```

It works with every program that prints its report: `codex exec`, `gemini -p`, a script of yours. `--strict` ends with code 3 when something was not said, for a build.

## Always

```
npx qat-proof init claude        # or codex, gemini, cursor
```

From now on your agent program compares after every answer. When everything was said, it is quiet. At the end of a session there is one page: the report as the agent wrote it, and below it, in another color, the sentence it left out.

With `--ask` it does not tell you, it asks the agent: your report leaves out these changes, tell the user about them. The agent is asked once. Cursor always works this way, because it does not show what a hook says.

`npx qat-proof undo claude` takes it out again. `--here` puts it into the project instead, for everybody who works on it.

| Tested inside the real program, with a scripted model | |
|---|---|
| Claude Code, Codex, Gemini CLI | yes, every week |
| Cursor | no, it needs an account. Tested with the messages it documents |

## Over MCP

`npx qat-proof mcp` is an MCP server with one tool, `check_report`. An agent hands in its report before it sends it, and hears what is missing. For clients without hooks:

```json
{ "mcpServers": { "qat": { "command": "npx", "args": ["-y", "qat-proof", "mcp"] } } }
```

`npx qat-proof mcp -- <server>` stands before another MCP server, passes everything on unchanged, and notes the calls. So “the agent sent an e-mail and did not say so” shows up as well. Arguments and answers are kept as digests.

It speaks MCP 2026-07-28, without a handshake, and the older versions.

## What it does

1. It notes every file in the folder: name, size, SHA-256. It also notes the branches, tags, settings and hooks of Git.
2. The agent works.
3. It notes everything again. The difference is what was done.
4. It reads the report with [fixed rules](https://github.com/Yousofalali/qat/blob/main/said-and-done/RULES.md), without a model. When the rules are in doubt, they decide for the agent.
5. It signs the result into a `.qat-proof`: the report, names, sizes and digests. No file contents.

`npx qat-proof verify <file>` checks such a record offline. The signatures are checked by the Rust verifier of QAT, compiled to WebAssembly; the comparison is made again from the record.

No account, no network, no dependency, no telemetry. What it writes stays under `~/.qat`.

## What it does not do

- It sees files, Git, and the MCP calls that go through it. It does not see payments, messages sent another way, or processes that keep running.
- It sees what changed while the agent worked. If you edit a file in the same minutes, your change is in the list too.
- It does not look into `node_modules` and [similar folders](https://github.com/Yousofalali/qat/blob/main/said-and-done/js/lib/snapshot.mjs). It tells you what was added there.
- A signature shows that a record was not changed afterward. It does not show that the computer it was made on was honest.
- It has not been audited.

Apache-2.0. Part of [QAT](https://github.com/Yousofalali/qat), made in Aqaba, Jordan. In Python, with adapters for the OpenAI Agents SDK, LangChain and LangGraph: `uvx qat-proof`.
