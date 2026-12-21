from fastapi import APIRouter, Depends

from app.schemas import items
from app.services.workspace import Workspace

router = APIRouter()


@router.get("/boards", response_model=list[items.Summary])
def boards(ws: Workspace = Depends()):
    return ws.boards()


@router.post("/boards", response_model=items.Detail, status_code=201)
def create_board(data: items.BoardInput, ws: Workspace = Depends()):
    return ws.add_board(data)


@router.post("/boards/templates/office", response_model=items.Detail, status_code=201)
def create_office(ws: Workspace = Depends()):
    return ws.template()


@router.get("/boards/{key}", response_model=items.Detail)
def get_board(key: int, ws: Workspace = Depends()):
    return ws.board(key)


@router.patch("/boards/{key}", response_model=items.Detail)
@router.put("/boards/{key}", response_model=items.Detail)
def edit_board(key: int, data: items.BoardInput, ws: Workspace = Depends()):
    return ws.update(ws.board(key), data)


@router.delete("/boards/{key}", status_code=204)
def delete_board(key: int, ws: Workspace = Depends()):
    ws.remove(ws.board(key))


@router.post("/boards/{key}/lists", response_model=items.ListView, status_code=201)
def create_column(key: int, data: items.Column, ws: Workspace = Depends()):
    return ws.add_column(key, data)


@router.get("/lists/{key}", response_model=items.ListView)
def get_column(key: int, ws: Workspace = Depends()):
    return ws.column(key)


@router.get("/boards/{key}/lists", response_model=list[items.ListView])
def board_lists(key: int, ws: Workspace = Depends()):
    return ws.board(key).lists


@router.patch("/lists/{key}", response_model=items.ListView)
def patch_column(key: int, data: items.ListPatch, ws: Workspace = Depends()):
    return ws.update(ws.column(key), data)


@router.put("/lists/{key}", response_model=items.ListView)
def edit_column(key: int, data: items.Column, ws: Workspace = Depends()):
    return ws.update(ws.column(key), data)


@router.delete("/lists/{key}", status_code=204)
def delete_column(key: int, ws: Workspace = Depends()):
    ws.remove(ws.column(key))
