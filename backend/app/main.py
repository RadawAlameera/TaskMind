from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api import ai, auth, boards, tasks
from app.core.config import settings
from app.core.database import Base, engine
from app.repositories.migrate import upgrade


@asynccontextmanager
async def lifespan(app):
    upgrade(engine)
    Base.metadata.create_all(engine)
    yield


app = FastAPI(title="TaskMind", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.cors_origin],
    allow_headers=["Authorization", "Content-Type"],
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
)


@app.get("/health")
@app.get("/api/health")
def health():
    return {"status": "ok"}


app.include_router(boards.router)
app.include_router(boards.router, prefix="/api")
app.include_router(tasks.router)
app.include_router(tasks.router, prefix="/api")

app.include_router(auth.router)
app.include_router(auth.router, prefix="/api")


@app.exception_handler(RequestValidationError)
async def invalid(request, exc):
    return JSONResponse(
        {"detail": "Girdi geçersiz. Alanları kontrol edin."}, status_code=422
    )


app.include_router(ai.router)
app.include_router(ai.router, prefix="/api")
