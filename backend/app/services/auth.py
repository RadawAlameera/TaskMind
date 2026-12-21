from fastapi import Depends, HTTPException
from sqlalchemy.exc import IntegrityError

from app.core import security
from app.core.google import verify_google
from app.models.entities import User
from app.repositories.store import Store
from app.services.links import Links


class Auth:
    def __init__(self, store: Store = Depends()):
        self.store = store

    def register(self, data, links: Links, tasks):
        user = User(
            email=data.email.lower(),
            hashed_password=security.hash_password(data.password),
        )
        try:
            self.store.save(user)
        except IntegrityError:
            raise HTTPException(409, "Bu e-posta zaten kayıtlı.") from None
        links.issue(user, "verify-email", tasks)
        return {"email": user.email}

    def login(self, data):
        user = self.store.by_email(data.email.lower())
        if (
            not user
            or not user.hashed_password
            or not security.verify(data.password, user.hashed_password)
        ):
            raise HTTPException(401, "E-posta veya parola hatalı.")
        if not user.is_verified:
            raise HTTPException(403, "Giriş için önce e-postanı doğrula.")
        return self.session(user)

    def google(self, credential):
        email, subject = verify_google(credential)
        user = self.store.by_email(email)
        if not user:
            user = User(email=email)
        elif user.google_sub and user.google_sub != subject:
            raise HTTPException(409, "Hesap başka bir Google kimliğine bağlı.")
        elif not user.is_verified:
            # Daha önce başkasının bu e-postayla belirlemiş olabileceği şifreyi koruma.
            user.hashed_password = None
        if user.id:
            self.store.clear_links(user.id)
        user.google_sub = subject
        user.is_verified = True
        try:
            self.store.save(user)
        except IntegrityError:
            raise HTTPException(409, "Google hesabı eşleştirilemedi.") from None
        return self.session(user)

    def session(self, user):
        return {
            "email": user.email,
            "access_token": security.token(user.id, user.token_version),
            "token_type": "bearer",
        }
