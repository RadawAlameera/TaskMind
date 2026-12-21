import pytest
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.database import engine
from app.models.entities import Board, Task, TaskList, User
from app.repositories.store import Store


def test_cascade_and_fk(guest):
    with Session(engine) as db:
        store = Store(db)
        user = store.save(User(email="owner@example.org"))
        board = store.save(Board(name="A", owner_id=user.id))
        column = store.save(TaskList(name="L", position=0, board_id=board.id))
        parent = store.save(Task(title="P", list_id=column.id))
        child = store.save(Task(title="C", list_id=column.id, parent_task_id=parent.id))
        key = child.id
        store.delete(user)
        db.expunge_all()
        assert store.get(Task, key) is None
        with pytest.raises(IntegrityError):
            store.save(Task(title="X", list_id=999))
