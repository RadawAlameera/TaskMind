from typing import Annotated

from pydantic import Field, StringConstraints

from app.schemas.items import Input


class Message(Input):
    text: str = Field(min_length=1, max_length=500)


class ParseTask(Message):
    list_id: int = Field(gt=0)


class Steps(Input):
    titles: list[
        Annotated[
            str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)
        ]
    ] = Field(min_length=3, max_length=6)
