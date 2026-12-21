from fastapi import APIRouter, Depends

from app.schemas import items
from app.services.workspace import Workspace

router = APIRouter()


@router.post("/lists/{key}/tasks", response_model=items.TaskView, status_code=201)
def create_task(key: int, data: items.CreateItem, ws: Workspace = Depends()):
    return ws.add_task(key, data)


@router.get("/tasks/{key}", response_model=items.TaskView)
def get_task(key: int, ws: Workspace = Depends()):
    return ws.task(key)


@router.get("/lists/{key}/tasks", response_model=list[items.TaskView])
def tasks(key: int, ws: Workspace = Depends()):
    return ws.column(key).tasks


@router.patch("/tasks/{key}", response_model=items.TaskView)
def patch_task(key: int, data: items.TaskPatch, ws: Workspace = Depends()):
    return ws.update(ws.task(key), data)


@router.put("/tasks/{key}", response_model=items.TaskView)
def edit_task(key: int, data: items.Edit, ws: Workspace = Depends()):
    return ws.update(ws.task(key), data)


@router.delete("/tasks/{key}", status_code=204)
def delete_task(key: int, ws: Workspace = Depends()):
    ws.remove(ws.task(key))
