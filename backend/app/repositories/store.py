from fastapi import Depends
from sqlalchemy import delete, select
from sqlalchemy.dialects.sqlite import insert
from sqlalchemy.orm import Session

from app.core.database import session
from app.models.entities import Board, MailToken, Task, User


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
        if isinstance(row, Task):
            for child in self.children(row.id):
                self.db.delete(child)
        self.db.delete(row)
        self.db.commit()

    def by_email(self, email):
        return self.db.scalar(select(User).where(User.email == email))

    def put_token(self, user_id, purpose, digest, expires):
        stmt = insert(MailToken).values(
            user_id=user_id, purpose=purpose, digest=digest, expires=expires
        )
        self.db.execute(
            stmt.on_conflict_do_update(
                index_elements=["user_id", "purpose"],
                set_={"digest": digest, "expires": expires},
            )
        )
        self.db.commit()

    def claim(self, digest, purpose, now):
        stmt = delete(MailToken).where(
            MailToken.digest == digest,
            MailToken.purpose == purpose,
            MailToken.expires > now,
        )
        key = self.db.scalar(stmt.returning(MailToken.user_id))
        return self.get(User, key) if key else None

    def clear_links(self, key):
        self.db.execute(delete(MailToken).where(MailToken.user_id == key))
