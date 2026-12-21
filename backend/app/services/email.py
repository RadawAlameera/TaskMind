import logging
import secrets
import smtplib
import ssl
import sys
from email.message import EmailMessage
from html import escape

from app.core.config import ROOT, settings

log = logging.getLogger("uvicorn.error")


class EmailService:
    def send(self, address, purpose, token):
        verify = purpose == "verify-email"
        title = "E-postanı doğrula" if verify else "Şifreni sıfırla"
        url = f"{settings.frontend_url.rstrip('/')}/{purpose}?token={token}"
        note = f"Bu bağlantı {24 if verify else 1} saat geçerlidir ve bir kez kullanılabilir. İsteği sen yapmadıysan bu e-postayı yok say."
        msg = EmailMessage()
        msg["From"] = settings.mail_from
        msg["To"] = address
        msg["Subject"] = "TaskMind • " + title
        msg.set_content(f"{title}\n{url}\n\n{note}")
        msg.add_alternative(
            f'<h2>TaskMind</h2><p><a href="{escape(url)}">{title}</a></p><p>{note}</p>',
            subtype="html",
        )
        try:
            if not settings.smtp_host:
                folder = ROOT / ".mailbox"
                folder.mkdir(exist_ok=True, mode=0o700)
                path = folder / (secrets.token_hex(12) + ".eml")
                with path.open("xb") as file:
                    file.write(msg.as_bytes())
                if sys.stdout and sys.stdout.isatty():
                    print(msg.get_body(("plain",)).get_content(), flush=True)
                log.info("TaskMind • %s • Geliştirme postası: %s", title, path)
                return
            context = ssl.create_default_context()
            if settings.smtp_port == 465:
                server = smtplib.SMTP_SSL(
                    settings.smtp_host, 465, timeout=10, context=context
                )
            else:
                server = smtplib.SMTP(
                    settings.smtp_host, settings.smtp_port, timeout=10
                )
            with server:
                if settings.smtp_port != 465:
                    server.starttls(context=context)
                if settings.smtp_user:
                    server.login(
                        settings.smtp_user, settings.smtp_password.get_secret_value()
                    )
                server.send_message(msg)
        except (OSError, smtplib.SMTPException, ValueError):
            log.error(
                "TaskMind e-posta teslimi başarısız. SMTP ayarlarını kontrol edin."
            )
