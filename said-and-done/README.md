# Said and done

An agent finishes and tells you what it did. This part of QAT compares that with what it did.

| | |
|---|---|
| [`RULES.md`](RULES.md) | the rules, one page |
| [`vectors/cases.json`](vectors/cases.json) | reports, changes and the right answer, for every implementation |
| [`js/`](js) | `npx qat-proof`: the ten seconds, running an agent, hooks for four agent programs, the MCP part |
| [`python/`](python) | `uvx qat-proof`: the same rules, for programs, the OpenAI Agents SDK, LangChain and LangGraph |
| [`clients/`](clients) | tests inside the real agent programs, with a script in the place of the model |
| [`recording/`](recording) | the ten seconds as a recording, and the two scripts that make the picture from it |

The record is a normal `.qat-proof` ([format](../docs/QAT_PROOF_SPEC.md)). The Rust command `qat proof verify` and the [page in the browser](https://yousofalali.github.io/qat/verify-receipt.html) accept it as it is.
