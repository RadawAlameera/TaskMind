import secrets
from unittest.mock import patch

from conftest import sign_in
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import engine
from app.models.entities import AuthToken
from app.services.links import digest

prefix = "/api/auth/"
address = {"email": "student@example.org"}


def test_verification(guest):
    data = dict(address, password=secrets.token_hex(10))
    assert guest.post(prefix + "register", json=data).status_code == 201
    login = guest.post(prefix + "login", json=data).json()
    assert set(login) == {"access_token", "token_type"}
    guest.headers["Authorization"] = "Bearer " + login["access_token"]
    assert guest.get(prefix + "me").json()["is_verified"] is False
    for path in ["/api/boards", "/api/boards/1/lists", "/api/lists/1/tasks"]:
        blocked = guest.get(path)
        assert blocked.status_code == 403 and blocked.json() == {
            "detail": "email_not_verified"
        }
    token = guest.mail.call_args.args[-1]
    with Session(engine) as db:
        row = db.scalar(select(AuthToken))
        assert row.token_hash == digest(token) and row.token_hash != token
    url = prefix + "verify-email"
    assert guest.post(url, json={"token": "wrong"}).status_code == 400
    assert (
        guest.post(
            prefix + "reset-password",
            json={"token": token, "new_password": data["password"]},
        ).status_code
        == 400
    )
    with patch("app.services.links.time", return_value=10**10):
        assert guest.post(url, json={"token": token}).status_code == 400
    guest.post(prefix + "resend-verification", json=address)
    new = guest.mail.call_args.args[-1]
    assert new != token
    assert guest.post(url, json={"token": token}).status_code == 400
    assert guest.post(url, json={"token": new}).is_success
    assert guest.post(url, json={"token": new}).status_code == 400
    assert guest.post(prefix + "login", json=data).is_success


def test_reset(guest):
    old = sign_in(guest, address["email"])
    guest.post(prefix + "forgot-password", json=address)
    data = {
        "new_password": secrets.token_hex(12),
        "token": guest.mail.call_args.args[-1],
    }
    url = prefix + "reset-password"
    with patch("app.services.links.time", return_value=10**10):
        assert guest.post(url, json=data).status_code == 400
    assert guest.post(url, json=data).is_success
    assert guest.post(url, json=data).status_code == 400
    with Session(engine) as db:
        row = db.scalar(select(AuthToken).filter_by(purpose="reset_password"))
        assert (
            row.used_at
            and 3598 < (row.expires_at - row.created_at).total_seconds() <= 3600
        )
    assert guest.get("/boards").status_code == 401
    assert guest.post(prefix + "login", json=old).status_code == 401
    assert guest.post(
        prefix + "login", json=dict(address, password=data["new_password"])
    ).is_success


def test_enumeration_and_limit(guest):
    guest.post(prefix + "register", json=dict(address, password=secrets.token_hex(10)))
    guest.mail.reset_mock()
    for action in ["forgot-password", "resend-verification"]:
        url = prefix + action
        missing = guest.post(url, json={"email": "missing@example.org"})
        for _ in range(4):
            response = guest.post(url, json=address)
            assert response.status_code == missing.status_code == 200
            assert response.json() == missing.json()
    assert guest.mail.call_count == 3
