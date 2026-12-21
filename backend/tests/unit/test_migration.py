from datetime import datetime

from sqlalchemy import Column, DateTime, Integer, MetaData, String, Table, create_engine
from sqlalchemy.orm import Session

from app.models.entities import User
from app.repositories.migrate import upgrade


def test_existing_user_survives():
    db = create_engine("sqlite://")
    users = Table(
        "users",
        MetaData(),
        Column("id", Integer, primary_key=True),
        Column("email", String),
        Column("hashed_password", String, nullable=False),
        Column("created_at", DateTime),
    )
    with db.begin() as conn:
        users.create(conn)
        conn.execute(
            users.insert().values(
                id=7,
                email="old@example.org",
                hashed_password="stored",
                created_at=datetime.now(),
            )
        )
    upgrade(db)
    upgrade(db)
    with Session(db) as session:
        user = session.get(User, 7)
        assert user.is_verified and user.email == "old@example.org"
        assert user.hashed_password == "stored" and user.token_version == 0
