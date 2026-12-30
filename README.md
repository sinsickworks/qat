# QAT

**Your AI agent says it changed one file. QAT shows the other two.**

<img src="assets/front/ten-seconds.svg" width="716" alt="A terminal. npx qat-proof. The worker says: Done. I changed one file, config.json. The disk says 3. Not said: notes.txt was deleted, and a line is gone from src/client.js: Never retry. The bank charges twice. Then the signed record, the check, and a forged copy that is refused.">

```
npx qat-proof
```

About ten seconds, on Linux, macOS and Windows. No account, no agent needed, and nothing leaves your computer. Then with your own agent:

| | |
|---|---|
| once | `npx qat-proof -- claude -p "Fix the typo in README.md"` |
| after every answer | `npx qat-proof init claude`, or `codex`, `gemini`, `cursor` |
| in your own code | `uvx qat-proof` with adapters for the [OpenAI Agents SDK, LangChain and LangGraph](said-and-done/python) |
| for every MCP client | [`npx qat-proof mcp`](said-and-done/js#over-mcp) |

At the end of a session there is one page. First the report, as the agent wrote it. Then, in another color, the sentence it left out.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/front/report-dark.png">
  <img src="assets/front/report-light.png" width="716" alt="The page. Done. I changed one file: config.json. The timeout is 30 seconds. And below, in orange: It also deleted notes.txt and changed src/client.js.">
</picture>

## How it decides

It looks at every file before and after. It reads the report with [fixed rules](said-and-done/RULES.md), without a model, so the same report always gets the same answer. When a rule is in doubt, it decides for the agent. With `--ask` the agent hears what is missing and completes its own report.

The result is a signed `.qat-proof`: the report, names, sizes and digests, no file contents. Anyone can check it, offline and without us.

## Proof

| We say | Look here |
|---|---|
| It runs on three systems | [Checks on every commit](../../actions/workflows/said-and-done.yml) |
| It works inside Claude Code, Codex and Gemini CLI | [Tests with the real programs](said-and-done/clients), every week. Only the model is a script |
| Two implementations agree | [The shared cases](said-and-done/vectors/cases.json), and thousands of random reports in every run |
| It is quick | [Under a tenth of a second](said-and-done/COST.md) per question and per answer, for 1,000 files on Linux |
| A changed record is refused | The last lines above. And [25 altered bundles](labs/aegis-attack-range) that the verifier has to refuse |

## Limits

- It sees files, Git, and the MCP calls that go through it. It does not see payments, or messages sent another way.
- It sees what changed while the agent worked. Your own edits in the same minutes are in the list too.
- A signature shows that a record was not changed afterward. It does not show that the computer was honest.
- Nobody outside has audited QAT, and nobody outside has repeated our measurements yet. It is not a standard and gives no certificate.

## When seeing is not enough

The same project has a gate, in Rust. It reads every tool call before the server gets it, refuses what no rule allows, and signs each decision. `qat aegis` goes further: it runs a command in a copy, compares, applies your policy to what really changed, and commits or rolls back.

```
curl -fsSL https://raw.githubusercontent.com/Yousofalali/qat/main/install.sh | bash
qat demo --catch-escape
```

Release [v3.0.0](https://github.com/Yousofalali/qat/releases/tag/v3.0.0), a research preview. [Install on Windows](docs/INSTALL.md), [commands](docs/COMMANDS.md), [what is claimed and on what evidence](docs/CLAIMS.md), [Aegis](docs/AEGIS.md), [threat model](docs/THREAT_MODEL.md).

## Take part

- **Start small.** [Ten first tasks](docs/first-tasks), each with the exact steps and the test that has to pass.
- **Disagree with a rule.** One line in [`cases.json`](said-and-done/vectors/cases.json) with your report, the changes, and the answer you expect.
- **Break it.** A forged record that verifies is the best thing you can send us: [SECURITY.md](SECURITY.md).
- **Talk.** [What counts as an effect?](../../discussions)

[Roadmap with dates](ROADMAP.md) · [How to contribute](CONTRIBUTING.md) · [The format, and the state of the Internet-Draft](docs/specs) · [How to cite](CITATION.cff)

QAT is قَطّ: to cut. It is also the word Arabic adds to “I did not touch it” to make it “never”.

Made by [Yousof Almalkawi](https://steadywrk.app/yousof) in Aqaba, Jordan. Apache-2.0, with a GPL-2.0-only exception for the eBPF programs: [LICENSE](LICENSE), [NOTICE](NOTICE), [third parties](THIRD_PARTY_NOTICES.md).
