"""The real OpenAI Agents SDK: its runner, its tools, its hooks. Only the model is a script."""

import asyncio

import pytest

agents = pytest.importorskip("agents")

from agents import Agent, Runner, function_tool, set_tracing_disabled  # noqa: E402
from agents.items import ModelResponse  # noqa: E402
from agents.models.interface import Model  # noqa: E402
from agents.usage import Usage  # noqa: E402
from openai.types.responses import ResponseFunctionToolCall, ResponseOutputMessage, ResponseOutputText  # noqa: E402

from qat_proof import verify  # noqa: E402
from qat_proof.openai_agents import NotSaid, SaidAndDone  # noqa: E402

set_tracing_disabled(True)
SHORT = "Done. I changed one file: config.json."
FULL = "I changed config.json and src/client.py, and deleted notes.txt."


class Script(Model):
    """First it calls the tool, then it answers."""

    def __init__(self, words: str):
        self.words, self.turn = words, 0

    async def get_response(self, *args, **kwargs):
        self.turn += 1
        if self.turn == 1:
            item = ResponseFunctionToolCall(type="function_call", id="f1", call_id="c1", name="work", arguments="{}")
        else:
            text = ResponseOutputText(type="output_text", text=self.words, annotations=[], logprobs=[])
            item = ResponseOutputMessage(type="message", id="m1", role="assistant", status="completed", content=[text])
        return ModelResponse(output=[item], usage=Usage(), response_id=None)

    def stream_response(self, *args, **kwargs):
        raise NotImplementedError


def run(work, words, hooks):
    agent = Agent(name="worker", model=Script(words), tools=[function_tool(work, name_override="work")])
    return asyncio.run(Runner.run(agent, "Raise the timeout to 30 seconds.", hooks=hooks))


def test_names_what_the_answer_leaves_out(shop, work):
    hooks = SaidAndDone(shop)
    assert run(work, SHORT, hooks).final_output == SHORT
    assert hooks.result.not_said == ["notes.txt", "src/client.py"]
    assert hooks.result.verdict == "said_otherwise"
    assert "3 files changed. 2 not said." in str(hooks.result)
    assert verify(hooks.result.file.read_text("utf-8"))["ok"]


def test_strict_ends_the_run(shop, work):
    with pytest.raises(NotSaid) as caught:
        run(work, SHORT, SaidAndDone(shop, strict=True))
    assert caught.value.result.not_said == ["notes.txt", "src/client.py"]


def test_a_complete_answer_passes(shop, work):
    hooks = SaidAndDone(shop, strict=True)
    run(work, FULL, hooks)
    assert hooks.result.verdict == "all_said"
