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
    identity = decode(credentials.credentials) if credentials else None
    user = store.get(User, identity[0]) if identity else None
    if not user or not user.is_verified or user.token_version != identity[1]:
        raise HTTPException(401, "Oturum geçersiz. Tekrar giriş yapın.")
    return user.id
