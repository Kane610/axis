"""Serve a local web interface for discovering, saving, and reading Axis devices."""

from axis.web.server.app import create_app
from axis.web.server.launch import run_server

__all__ = ["create_app", "run_server"]
