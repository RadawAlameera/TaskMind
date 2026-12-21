from fastapi import APIRouter, Depends

from app.schemas.auth import Credentials
from app.services.auth import Auth

router = APIRouter(prefix="/auth")


@router.post("/register", status_code=201)
def register(data: Credentials, auth: Auth = Depends()):
    return auth.register(data)


@router.post("/login")
def login(data: Credentials, auth: Auth = Depends()):
    return auth.login(data)
