# qat-proof

**What your AI agent changed and did not say.**

```
uvx qat-proof
```

Ten seconds, no agent needed: a small script does a job in a test folder and reports “I changed one file”. You see what the folder says.

## In your code

```python
from qat_proof import watch

with watch("my/project") as it:
    answer = my_agent("Raise the timeout to 30 seconds.")
    it.report(answer)

print(it.result)
it.result.not_said  # ["notes.txt", "src/client.py"]
```

```
3 files changed. 2 not said.
  said      config.json    changed, 3 lines
  not said  notes.txt      deleted, 1 line
  not said  src/client.py  changed, 2 → 1 line
  The report counts 1. The disk counts 3.
```

**OpenAI Agents SDK**

```python
from qat_proof.openai_agents import SaidAndDone

hooks = SaidAndDone("my/project")
await Runner.run(agent, "Raise the timeout to 30 seconds.", hooks=hooks)
print(hooks.result)
```

**LangChain and LangGraph**

```python
from qat_proof.langchain import SaidAndDone

agent = create_agent(model, tools, middleware=[SaidAndDone("my/project", ask=True)])
```

With `ask=True` the agent is asked once to say what it left out, and its answer becomes complete. For a graph of your own there is `SaidAndDoneCallback`.

## What it does

It notes every file in the folder before and after, takes the difference, and reads the report with [fixed rules](https://github.com/Yousofalali/qat/blob/main/said-and-done/RULES.md), without a model. When the rules are in doubt, they decide for the agent. The result is signed into a `.qat-proof`: the report, names, sizes and digests, no file contents. `qat-proof verify <file>` checks it offline.

No account, no network, no telemetry. One dependency: `cryptography`, for the signature.

## What it does not do

It sees files and Git, not messages, payments or calls to other computers. If you edit a file while the agent works, your change is in the list too. A signature shows that a record was not changed afterward. It does not show that the computer it was made on was honest. It has not been audited.

Apache-2.0. Part of [QAT](https://github.com/Yousofalali/qat), made in Aqaba, Jordan. The same tool for Node, with hooks for Claude Code, Codex, Gemini CLI and Cursor: `npx qat-proof`.
