import os
import secrets

import pytest
from fastapi.testclient import TestClient

os.environ["DATABASE_URL"] = "sqlite://"
os.environ["JWT_SECRET"] = secrets.token_hex(32)
os.environ["GEMINI_API_KEY"] = ""


@pytest.fixture
def guest():
    from app.core.database import Base, engine
    from app.main import app

    Base.metadata.drop_all(engine)
    with TestClient(app) as client:
        yield client
    engine.dispose()


def sign_in(client, email):
    data = {"email": email, "password": secrets.token_hex(12)}
    assert client.post("/auth/register", json=data).status_code == 201
    token = client.post("/auth/login", json=data).json()["access_token"]
    client.headers["Authorization"] = "Bearer " + token
    return data


@pytest.fixture
def client(guest):
    sign_in(guest, "a@example.org")
    return guest
