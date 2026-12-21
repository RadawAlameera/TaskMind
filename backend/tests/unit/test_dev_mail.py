from unittest.mock import MagicMock, patch

from app.core.config import settings
from app.services.email import EmailService


def test_console_preview(monkeypatch):
    monkeypatch.setattr(settings, "smtp_host", "")
    with (
        patch("app.services.email.ROOT", MagicMock()),
        patch("app.services.email.sys.stdout") as console,
    ):
        EmailService().send("student@example.org", "verify-email", "example")
        assert any(
            "/verify-email?token=example" in str(call)
            for call in console.write.call_args_list
        )
