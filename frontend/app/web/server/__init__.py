"""Serve a local web interface for discovering, saving, and reading Axis devices."""

from app.web.server.app import create_app
from app.web.server.launch import run_server

__all__ = ["create_app", "run_server"]
