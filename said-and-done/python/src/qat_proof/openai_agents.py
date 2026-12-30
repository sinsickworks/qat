"""Said and done for the OpenAI Agents SDK.

    from agents import Agent, Runner
    from qat_proof.openai_agents import SaidAndDone

    hooks = SaidAndDone("my/project")
    result = await Runner.run(agent, "Raise the timeout to 30 seconds.", hooks=hooks)
    print(hooks.result)             # what changed, and what the answer leaves out

With `strict=True` the run ends with `NotSaid` when a change was not said.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

from agents import RunHooks

from .session import Result, watch


class NotSaid(Exception):
    """The answer of the agent leaves out something it changed. `result` says what."""

    def __init__(self, result: Result):
        super().__init__(str(result))
        self.result = result


class SaidAndDone(RunHooks[Any]):
    """Looks at the folder when the first agent starts, and again when the final answer is there."""

    def __init__(self, folder: str | Path = ".", *, strict: bool = False, **options: Any):
        self._watch = watch(folder, client="openai-agents", **options)
        self._strict = strict
        self._open = False
        self.result: Result | None = None

    async def on_agent_start(self, context: Any, agent: Any) -> None:
        if not self._open:  # a handoff starts the next agent of the same run
            self._watch.start()
            self._open = True
            self.result = None

    async def on_agent_end(self, context: Any, agent: Any, output: Any) -> None:
        self._watch.report(output)
        self.result = self._watch.finish()
        self._open = False
        if self._strict and self.result.not_said:
            raise NotSaid(self.result)
