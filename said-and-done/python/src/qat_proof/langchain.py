"""Said and done for LangChain agents and for any LangGraph graph.

An agent made with `create_agent`:

    from langchain.agents import create_agent
    from qat_proof.langchain import SaidAndDone

    watcher = SaidAndDone("my/project", ask=True)   # ask: the agent completes its own report
    agent = create_agent(model, tools, middleware=[watcher])
    agent.invoke({"messages": [("user", "Raise the timeout to 30 seconds.")]})
    print(watcher.result)

Any other graph whose state has "messages":

    from qat_proof.langchain import SaidAndDoneCallback

    watcher = SaidAndDoneCallback("my/project")
    graph.invoke(state, config={"callbacks": [watcher]})
    print(watcher.result)
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

from langchain_core.callbacks import BaseCallbackHandler
from langchain_core.messages import AIMessage, HumanMessage

from .session import Result, watch


def _last_words(messages: list[Any]) -> str:
    last = next((message for message in reversed(messages) if isinstance(message, AIMessage)), None)
    return "" if last is None else str(last.text)


class SaidAndDoneCallback(BaseCallbackHandler):
    """Looks at the folder when the outermost run starts, and again when it ends."""

    run_inline = True  # in order, also when the graph runs asynchronously

    def __init__(self, folder: str | Path = ".", **options: Any):
        self._watch = watch(folder, client="langgraph", **options)
        self._root: Any = None
        self.result: Result | None = None

    def on_chain_start(self, serialized: Any, inputs: Any, *, run_id: Any, parent_run_id: Any = None, **_: Any) -> None:
        if parent_run_id is None:
            self._root, self.result = run_id, None
            self._watch.start()

    def on_chain_end(self, outputs: Any, *, run_id: Any, **_: Any) -> None:
        if run_id != self._root:
            return
        messages = outputs.get("messages", []) if isinstance(outputs, dict) else getattr(outputs, "messages", [])
        self._watch.report(_last_words(messages))
        self.result = self._watch.finish()


try:
    from langchain.agents.middleware import AgentMiddleware, hook_config
except ImportError:  # LangGraph without LangChain: the callback above is enough
    pass
else:

    class SaidAndDone(AgentMiddleware):
        """Middleware for `create_agent`. With `ask=True` the agent is asked once to say what it left out."""

        def __init__(self, folder: str | Path = ".", *, ask: bool = False, **options: Any):
            super().__init__()
            self._watch = watch(folder, client="langchain", **options)
            self._ask = ask
            self._asked = False
            self.result: Result | None = None

        def before_agent(self, state: Any, runtime: Any) -> None:
            self._watch.start()
            self._asked, self.result = False, None

        @hook_config(can_jump_to=["model"])
        def after_model(self, state: Any, runtime: Any) -> dict[str, Any] | None:
            last = state["messages"][-1]
            if not isinstance(last, AIMessage) or last.tool_calls:
                return None  # still at work
            self._watch.report(str(last.text))
            if not self._ask or self._asked:
                return None
            question = self._watch.compare().question()
            if question is None:
                return None
            self._asked = True
            return {"messages": [HumanMessage(question)], "jump_to": "model"}

        def after_agent(self, state: Any, runtime: Any) -> None:
            self.result = self._watch.finish()
