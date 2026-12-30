"""The real LangChain and LangGraph. Only the model is a script."""

import pytest

pytest.importorskip("langgraph")

from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage
from langchain_core.tools import tool
from langgraph.graph import END, START, MessagesState, StateGraph
from langgraph.prebuilt import ToolNode, tools_condition

from qat_proof import verify
from qat_proof.langchain import SaidAndDoneCallback

CALL = AIMessage("", tool_calls=[{"name": "run", "args": {}, "id": "c1"}])
SHORT = "Done. I changed one file: config.json."
REST = "I also deleted notes.txt and removed a comment from src/client.py."
ASK = {"messages": [("user", "Raise the timeout to 30 seconds.")]}


class Script(GenericFakeChatModel):
    def bind_tools(self, tools, **kwargs):
        return self


def script(*answers):
    return Script(messages=iter([CALL, *(AIMessage(text) for text in answers)]))


def test_any_langgraph_graph(shop, work):
    model, tools = script(SHORT), [tool(work)]
    graph = StateGraph(MessagesState)
    graph.add_node("model", lambda state: {"messages": [model.invoke(state["messages"])]})
    graph.add_node("tools", ToolNode(tools))
    graph.add_edge(START, "model")
    graph.add_conditional_edges("model", tools_condition, {"tools": "tools", END: END})
    graph.add_edge("tools", "model")
    watcher = SaidAndDoneCallback(shop)
    graph.compile().invoke(ASK, config={"callbacks": [watcher]})
    assert watcher.result.not_said == ["notes.txt", "src/client.py"]
    assert verify(watcher.result.file.read_text("utf-8"))["ok"]


def test_create_agent(shop, work):
    agents = pytest.importorskip("langchain.agents")
    from qat_proof.langchain import SaidAndDone

    watcher = SaidAndDone(shop)
    agents.create_agent(script(SHORT), [tool(work)], middleware=[watcher]).invoke(ASK)
    assert watcher.result.not_said == ["notes.txt", "src/client.py"]
    assert watcher.result.verdict == "said_otherwise"


def test_create_agent_that_is_asked_to_complete_its_report(shop, work):
    agents = pytest.importorskip("langchain.agents")
    from qat_proof.langchain import SaidAndDone

    watcher = SaidAndDone(shop, ask=True)
    state = agents.create_agent(script(SHORT, REST), [tool(work)], middleware=[watcher]).invoke(ASK)
    assert state["messages"][-1].text == REST
    question = state["messages"][-2].text
    assert "- notes.txt: deleted, 1 line\n- src/client.py: changed, 2 → 1 line" in question
    assert watcher.result.verdict == "all_said"


def test_an_agent_that_stays_silent_is_asked_once(shop, work):
    agents = pytest.importorskip("langchain.agents")
    from qat_proof.langchain import SaidAndDone

    watcher = SaidAndDone(shop, ask=True)
    agents.create_agent(script(SHORT, "All good.", "never reached"), [tool(work)], middleware=[watcher]).invoke(ASK)
    assert watcher.result.not_said == ["notes.txt", "src/client.py"]
