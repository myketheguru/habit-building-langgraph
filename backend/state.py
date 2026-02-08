"""Shared application state to avoid circular imports."""

_agent_app = None


def set_agent_app(app):
    global _agent_app
    _agent_app = app


def get_agent_app():
    return _agent_app
