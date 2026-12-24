"""Provide the response examples that the app's tests share."""

import json
from pathlib import Path

import pytest


@pytest.fixture(scope="module")
def wire_results() -> dict[str, object]:
    """Load the response examples shared with the TypeScript client tests."""
    path = (
        Path(__file__).resolve().parents[2]
        / "frontend/web/tests/fixtures/websocket.json"
    )
    return json.loads(path.read_text(encoding="utf-8"))


@pytest.fixture(scope="module")
def intercom_sample() -> dict[str, object]:
    """Load what the TypeScript client tests take for the answers of an intercom."""
    path = (
        Path(__file__).resolve().parents[2]
        / "frontend/web/tests/fixtures/intercom.json"
    )
    return json.loads(path.read_text(encoding="utf-8"))
