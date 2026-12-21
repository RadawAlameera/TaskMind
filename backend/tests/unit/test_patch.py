import pytest
from pydantic import ValidationError

from app.schemas.items import TaskPatch


@pytest.mark.parametrize(
    "data", [{}, {"title": None}, {"priority": "unknown"}, {"list_id": 0}]
)
def test_patch(data):
    with pytest.raises(ValidationError):
        TaskPatch(**data)
