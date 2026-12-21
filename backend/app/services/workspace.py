from fastapi import Depends, HTTPException

from app.core.dependencies import owner_id
from app.models.entities import Board, Task, TaskList
from app.repositories.store import Store
from app.services.office import office_board


def missing():
    raise HTTPException(404, "Kayıt bulunamadı.")


class Workspace:
    def __init__(self, store: Store = Depends(), owner: int = Depends(owner_id)):
        self.store = store
        self.owner = owner

    def boards(self):
        return self.store.boards(self.owner)

    def board(self, key):
        row = self.store.get(Board, key)
        if not row or row.owner_id != self.owner:
            missing()
        return row

    def column(self, key):
        row = self.store.get(TaskList, key)
        if not row:
            missing()
        self.board(row.board_id)
        return row

    def task(self, key):
        row = self.store.get(Task, key)
        if not row:
            missing()
        self.column(row.list_id)
        return row

    def template(self):
        return self.store.save(office_board(self.owner))

    def add_board(self, data):
        return self.store.save(Board(owner_id=self.owner, **data.model_dump()))

    def add_column(self, key, data):
        return self.store.save(
            TaskList(board_id=self.board(key).id, **data.model_dump())
        )

    def add_task(self, key, data):
        column = self.column(key)
        fields = data.model_dump()
        if fields.get("parent_task_id"):
            parent = self.task(fields["parent_task_id"])
            if parent.list_id != column.id or parent.parent_task_id:
                missing()
        return self.store.save(Task(list_id=column.id, **fields))

    def update(self, row, data):
        changes = data.model_dump(exclude_unset=True)
        if isinstance(row, Task) and row.list_id != changes.get("list_id", row.list_id):
            if (
                row.parent_task_id
                or self.column(row.list_id).board_id
                != self.column(data.list_id).board_id
            ):
                raise HTTPException(422, "Görev bu listeye taşınamaz.")
            for child in self.store.children(row.id):
                child.list_id = data.list_id
        for key, value in changes.items():
            setattr(row, key, value)
        return self.store.save(row)

    def remove(self, row):
        self.store.delete(row)
