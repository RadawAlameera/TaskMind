from fastapi import APIRouter, BackgroundTasks, Depends, Request

from app.core.dependencies import current_user
from app.schemas.auth import (
    Address,
    Credentials,
    GoogleCredentials,
    Link,
    Profile,
    Reset,
)
from app.services.auth import Auth
from app.services.links import Links

router = APIRouter(prefix="/auth")


@router.get("/me", response_model=Profile)
def me(user=Depends(current_user)):
    return user


@router.post("/register", status_code=201)
def register(
    data: Credentials,
    tasks: BackgroundTasks,
    auth: Auth = Depends(),
    links: Links = Depends(),
):
    return auth.register(data, links, tasks)


@router.post("/login")
def login(data: Credentials, auth: Auth = Depends()):
    return auth.login(data)


@router.post("/verify-email")
def verify(data: Link, links: Links = Depends()):
    return links.consume(data, "verify-email")


@router.post("/reset-password")
def reset(data: Reset, links: Links = Depends()):
    return links.consume(data, "reset-password")


@router.post("/resend-verification")
def resend(
    data: Address, request: Request, tasks: BackgroundTasks, links: Links = Depends()
):
    return links.request(data.email, "verify-email", request.client.host, tasks)


@router.post("/forgot-password")
def forgot(
    data: Address, request: Request, tasks: BackgroundTasks, links: Links = Depends()
):
    return links.request(data.email, "reset-password", request.client.host, tasks)


@router.post("/google")
def google(data: GoogleCredentials, auth: Auth = Depends()):
    return auth.google(data.credential)
