from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, PositiveInt


class Input(BaseModel):
    model_config = ConfigDict(
        str_strip_whitespace=True, extra="forbid", from_attributes=True
    )


class Name(Input):
    name: str = Field(min_length=1, max_length=80)


class Column(Name):
    position: int = Field(default=0, ge=0, le=100000)


class Draft(Input):
    title: str = Field(min_length=1, max_length=200)
    priority: Literal["low", "medium", "high"]
    due_date: date | None


class Item(Draft):
    priority: Literal["low", "medium", "high"] = "medium"
    due_date: date | None = None
    status: Literal["todo", "done"] = "todo"
    description: str = Field(default="", max_length=2000)


class Edit(Item):
    list_id: PositiveInt


class TaskView(Edit):
    id: int
    parent_task_id: int | None


class ListView(Column):
    id: int
    tasks: list[TaskView]


class Summary(Name):
    id: int


class Detail(Summary):
    lists: list[ListView]
