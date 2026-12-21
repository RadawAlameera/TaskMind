import pytest
from pydantic import ValidationError

from app.schemas.items import Item


@pytest.mark.parametrize(
    "data",
    [
        {"title": " "},
        {"title": "x", "priority": "urgent"},
        {"title": "x", "due_date": "2026-02-30"},
    ],
)
def test_invalid(data):
    with pytest.raises(ValidationError):
        Item(**data)
