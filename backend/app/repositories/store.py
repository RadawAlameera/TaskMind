from datetime import UTC, datetime

from fastapi import Depends
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.database import session
from app.models.entities import AuthToken, Board, Task, User


class Store:
    def __init__(self, db: Session = Depends(session)):
        self.db = db

    def get(self, model, key):
        return self.db.get(model, key)

    def boards(self, owner):
        return self.db.scalars(
            select(Board).filter_by(owner_id=owner).order_by(Board.id)
        ).all()

    def children(self, key):
        return self.db.scalars(select(Task).filter_by(parent_task_id=key)).all()

    def save(self, *rows):
        self.db.add_all(rows)
        self.db.commit()
        return rows[0]

    def delete(self, row):
        self.db.delete(row)
        self.db.commit()

    def by_email(self, email):
        return self.db.scalar(select(User).where(User.email == email))

    def put_token(self, user_id, purpose, digest, expires):
        purpose = purpose.replace("-", "_")
        self.clear_links(user_id, purpose)
        self.save(
            AuthToken(
                user_id=user_id,
                purpose=purpose,
                token_hash=digest,
                expires_at=datetime.fromtimestamp(expires, UTC),
            )
        )

    def claim(self, digest, purpose, now):
        instant = datetime.fromtimestamp(now, UTC)
        stmt = (
            update(AuthToken)
            .where(
                AuthToken.token_hash == digest,
                AuthToken.purpose == purpose.replace("-", "_"),
                AuthToken.used_at.is_(None),
                AuthToken.expires_at > instant,
            )
            .values(used_at=instant)
        )
        key = self.db.scalar(stmt.returning(AuthToken.user_id))
        return self.get(User, key) if key else None

    def clear_links(self, key, purpose=None):
        stmt = update(AuthToken).where(
            AuthToken.user_id == key, AuthToken.used_at.is_(None)
        )
        if purpose:
            stmt = stmt.where(AuthToken.purpose == purpose)
        self.db.execute(stmt.values(used_at=datetime.now(UTC)))
