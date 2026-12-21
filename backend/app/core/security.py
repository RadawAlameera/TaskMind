from datetime import UTC, datetime, timedelta

import jwt
from passlib.hash import bcrypt

from app.core.config import settings


def hash_password(password):
    return bcrypt.hash(password)


def verify(password, hashed):
    return bcrypt.verify(password, hashed)


def token(key):
    return jwt.encode(
        {"sub": str(key), "exp": datetime.now(UTC) + timedelta(hours=8)},
        settings.jwt_secret.get_secret_value(),
        algorithm="HS256",
    )


def decode(value):
    try:
        return int(
            jwt.decode(
                value,
                settings.jwt_secret.get_secret_value(),
                algorithms=["HS256"],
                options={"require": ["exp", "sub"]},
            )["sub"]
        )
    except (jwt.InvalidTokenError, ValueError, TypeError):
        return None
