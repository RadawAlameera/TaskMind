from fastapi import APIRouter, Depends

from app.schemas.ai import Message
from app.schemas.items import TaskView
from app.services.assistant import Assistant

router = APIRouter(prefix="/ai")


@router.post("/lists/{key}/tasks", response_model=TaskView, status_code=201)
def create(key: int, data: Message, ai: Assistant = Depends()):
    return ai.create(key, data)


@router.post("/tasks/{key}/split", response_model=list[TaskView], status_code=201)
def split(key: int, ai: Assistant = Depends()):
    return ai.split(key)
