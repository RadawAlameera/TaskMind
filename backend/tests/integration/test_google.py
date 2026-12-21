from unittest.mock import patch

import pytest
from conftest import sign_in

from app.core.config import settings


@pytest.fixture
def google(monkeypatch):
    monkeypatch.setattr(settings, "google_client_id", "demo")
    with patch("app.core.google.id_token.verify_oauth2_token") as verify:
        verify.return_value = dict(
            sub="123",
            email="student@example.org",
            email_verified=True,
            iss="accounts.google.com",
            aud="demo",
        )
        yield verify


def login(client):
    return client.post("/api/auth/google", json={"id_token": "mock"})


def test_new(guest, google):
    result = login(guest)
    assert result.is_success
    assert google.call_args.kwargs["audience"] == "demo"
    guest.headers["Authorization"] = "Bearer " + result.json()["access_token"]
    assert guest.get("/boards").is_success
    assert (
        guest.post(
            "/auth/login",
            json={"email": "student@example.org", "password": "incorrect"},
        ).status_code
        == 401
    )
    assert login(guest).is_success


def test_link(guest, google):
    data = sign_in(guest, "student@example.org")
    guest.post("/boards", json={"name": "Ders"})
    guest.headers["Authorization"] = "Bearer " + login(guest).json()["access_token"]
    assert guest.get("/boards").json()[0]["name"] == "Ders"
    assert guest.post("/auth/login", json=data).is_success
    google.return_value["sub"] = "other"
    assert login(guest).status_code == 409


@pytest.mark.parametrize(
    "field,value", [("aud", "wrong"), ("iss", "other"), ("email_verified", False)]
)
def test_reject(guest, google, field, value):
    google.return_value[field] = value
    assert login(guest).status_code == 401


def test_expired(guest, google):
    google.side_effect = ValueError("expired")
    assert login(guest).status_code == 401


def test_disabled(guest, monkeypatch):
    monkeypatch.setattr(settings, "google_client_id", "")
    assert login(guest).status_code == 503


def test_pending_google_link_revokes_password_and_jwt(guest, google):
    import secrets

    data = {"email": google.return_value["email"], "password": secrets.token_hex(12)}
    guest.post("/api/auth/register", json=data)
    token = guest.post("/api/auth/login", json=data).json()["access_token"]
    result = login(guest)
    assert result.is_success
    guest.headers["Authorization"] = "Bearer " + token
    assert guest.get("/api/auth/me").status_code == 401
    assert guest.post("/api/auth/login", json=data).status_code == 401
    guest.headers["Authorization"] = "Bearer " + result.json()["access_token"]
    assert guest.get("/api/boards").is_success
