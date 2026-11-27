"""Test setup for Chapter 2 (the same as Chapter 1).

    pytest -k step1              # test your starter/agent.py
    pytest --solution            # test the finished solution/agent.py
"""

import importlib.util
import sys
from pathlib import Path
from types import SimpleNamespace as NS

import pytest

from shared import llm, store

HERE = Path(__file__).parent


def pytest_addoption(parser):
    parser.addoption("--solution", action="store_true", help="test solution/agent.py instead of starter/agent.py")


@pytest.fixture
def agent(request, monkeypatch, tmp_path):
    """The agent module under test (starter by default), with traces written to a temp folder."""
    which = "solution" if request.config.getoption("--solution") else "starter"
    spec = importlib.util.spec_from_file_location(f"agent_{which}", HERE / which / "agent.py")
    module = importlib.util.module_from_spec(spec)
    monkeypatch.setitem(sys.modules, spec.name, module)  # dataclasses look their module up here
    spec.loader.exec_module(module)
    monkeypatch.setattr("shared.trace.TRACE_DIR", tmp_path)
    store.reset()
    return module


@pytest.fixture
def fake_model(monkeypatch):
    """Replace the real model with canned replies, returned in order. No API key needed."""
    calls = []

    def install(replies):
        def create(**kwargs):
            calls.append({**kwargs, "messages": list(kwargs["messages"])})  # snapshot
            return replies.pop(0)
        monkeypatch.setattr(llm, "create", create)
        return calls
    return install


def usage():
    return NS(input_tokens=1000, output_tokens=100, cache_read_input_tokens=0, cache_creation_input_tokens=0)


def text(t):
    return NS(type="text", text=t)


def tool(name, tool_input, id="tu_1"):
    return NS(type="tool_use", name=name, input=tool_input, id=id)


def reply(*blocks, stop="end_turn"):
    return NS(content=list(blocks), stop_reason=stop, usage=usage(), model="claude-opus-5-5")
