from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.security import decode
from app.models.entities import User
from app.repositories.store import Store

bearer = HTTPBearer(auto_error=False)


def owner_id(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    store: Store = Depends(),
):
    key = decode(credentials.credentials) if credentials else None
    if not key or not store.get(User, key):
        raise HTTPException(401, "Oturum geçersiz. Tekrar giriş yapın.")
    return key
