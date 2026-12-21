from fastapi import HTTPException
from google.auth.exceptions import GoogleAuthError
from google.auth.transport.requests import Request
from google.oauth2 import id_token

from app.core.config import settings
from app.schemas.auth import Address


def verify_google(credential):
    client_id = settings.google_client_id
    if not client_id:
        raise HTTPException(503, "Google ile giriş yapılandırılmadı.")
    try:
        claims = id_token.verify_oauth2_token(credential, Request(), audience=client_id)
        if (
            claims.get("email_verified") is not True
            or claims.get("aud") != client_id
            or claims.get("iss")
            not in ("accounts.google.com", "https://accounts.google.com")
            or not claims.get("sub")
        ):
            raise ValueError
        return Address(email=claims["email"]).email.lower(), claims["sub"]
    except (GoogleAuthError, ValueError, KeyError, TypeError):
        raise HTTPException(401, "Google kimliği doğrulanamadı.") from None
