from fastapi import Depends, HTTPException
from sqlalchemy.exc import IntegrityError

from app.core import security
from app.models.entities import User
from app.repositories.store import Store


class Auth:
    def __init__(self, store: Store = Depends()):
        self.store = store

    def register(self, data):
        user = User(
            email=data.email.lower(),
            hashed_password=security.hash_password(data.password),
        )
        try:
            self.store.save(user)
        except IntegrityError:
            raise HTTPException(409, "Bu e-posta zaten kayıtlı.") from None
        return {"email": user.email}

    def login(self, data):
        user = self.store.by_email(data.email.lower())
        if not user or not security.verify(data.password, user.hashed_password):
            raise HTTPException(401, "E-posta veya parola hatalı.")
        return {"access_token": security.token(user.id), "token_type": "bearer"}
