from hashlib import sha256
from secrets import token_urlsafe
from threading import Lock
from time import monotonic, time

from fastapi import Depends, HTTPException

from app.core.security import hash_password
from app.repositories.store import Store
from app.services.email import EmailService

generic = {"message": "Uygun bir hesabın varsa bağlantı e-posta adresine gönderilecek."}
attempts = {}
lock = Lock()


def allowed(ip, email):
    now = monotonic()
    with lock:
        for key in list(attempts):
            if attempts[key][-1] <= now - 600:
                del attempts[key]
        for key, maximum in [(("ip", ip), 20), (("email", email), 3)]:
            recent = [t for t in attempts.get(key, []) if t > now - 600]
            if len(recent) >= maximum:
                return False
            attempts[key] = recent + [now]
    return True


def digest(value):
    return sha256(value.encode()).hexdigest()


class Links:
    def __init__(self, store: Store = Depends(), mail: EmailService = Depends()):
        self.store = store
        self.mail = mail

    def issue(self, user, purpose, tasks):
        token = token_urlsafe(32)
        ttl = 86400 if purpose == "verify-email" else 3600
        self.store.put_token(user.id, purpose, digest(token), int(time()) + ttl)
        tasks.add_task(self.mail.send, user.email, purpose, token)

    def request(self, email, purpose, ip, tasks):
        email = email.lower()
        if allowed(ip, email):
            user = self.store.by_email(email)
            if user and (purpose == "reset-password" or not user.is_verified):
                self.issue(user, purpose, tasks)
        return generic

    def consume(self, data, purpose):
        user = self.store.claim(digest(data.token), purpose, int(time()))
        if not user:
            raise HTTPException(
                400, "Bağlantı geçersiz, kullanılmış veya süresi dolmuş."
            )
        if purpose == "reset-password":
            user.hashed_password = hash_password(data.password)
            user.token_version += 1
        user.is_verified = True
        self.store.clear_links(user.id)
        self.store.save(user)
        return {"message": "İşlem tamamlandı. Giriş yapabilirsin."}
