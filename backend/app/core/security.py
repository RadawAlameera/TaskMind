from datetime import UTC, datetime, timedelta

import jwt
from passlib.hash import bcrypt

from app.core.config import settings


def hash_password(password):
    return bcrypt.hash(password)


def verify(password, hashed):
    return bcrypt.verify(password, hashed)


def token(key, version):
    return jwt.encode(
        {
            "sub": str(key),
            "token_version": version,
            "exp": datetime.now(UTC)
            + timedelta(minutes=settings.access_token_expire_minutes),
        },
        settings.jwt_secret.get_secret_value(),
        algorithm="HS256",
    )


def decode(value):
    try:
        claims = jwt.decode(
            value,
            settings.jwt_secret.get_secret_value(),
            algorithms=["HS256"],
            options={"require": ["exp", "sub", "token_version"]},
        )
        return int(claims["sub"]), claims["token_version"]
    except (jwt.InvalidTokenError, ValueError, TypeError):
        return None
