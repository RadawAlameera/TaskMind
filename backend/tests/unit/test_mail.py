import secrets
from unittest.mock import patch

import pytest

from app.core.config import settings
from app.services.email import EmailService
from app.services.links import allowed, attempts


@pytest.mark.parametrize("port,transport", [(465, "SMTP_SSL"), (587, "SMTP")])
def test_secure_mail(monkeypatch, port, transport, caplog):
    monkeypatch.setattr(settings, "smtp_host", "smtp.example.org")
    monkeypatch.setattr(settings, "smtp_port", port)
    monkeypatch.setattr(settings, "smtp_user", "student")
    token = secrets.token_urlsafe(32)
    with patch("app.services.email.smtplib." + transport) as factory:
        EmailService().send("test@example.org", "reset-password", token)
        server = factory.return_value
        assert server.starttls.called == (port == 587)
        server.login.assert_called_once()
        message = server.send_message.call_args.args[0]
        for kind in ("html", "plain"):
            body = message.get_body((kind,)).get_content()
            assert "1 saat" in body and token in body
    assert token not in caplog.text


def test_mail_error_is_private(monkeypatch, caplog):
    monkeypatch.setattr(settings, "smtp_host", "smtp.example.org")
    monkeypatch.setattr(settings, "smtp_port", 587)
    token = secrets.token_urlsafe(32)
    with patch("app.services.email.smtplib.SMTP", side_effect=OSError(token)):
        EmailService().send("test@example.org", "verify-email", token)
    assert "başarısız" in caplog.text
    assert token not in caplog.text


def test_ip_limit_expires():
    attempts.clear()
    with patch("app.services.links.monotonic", return_value=1):
        for n in range(20):
            assert allowed("ip", str(n))
        assert not allowed("ip", "new")
    with patch("app.services.links.monotonic", return_value=601):
        assert allowed("ip", "new")
    attempts.clear()
