import sqlite3

from sqlalchemy import StaticPool, create_engine, event
from sqlalchemy.orm import DeclarativeBase, Session

from app.core.config import settings


class Base(DeclarativeBase):
    pass


engine = create_engine(
    settings.database_url,
    poolclass=StaticPool if settings.database_url == "sqlite://" else None,
    connect_args={"check_same_thread": False},
)


@event.listens_for(engine, "connect")
def foreign_keys(connection, record):
    connection.setconfig(sqlite3.SQLITE_DBCONFIG_ENABLE_FKEY, True)


def session():
    with Session(engine, expire_on_commit=False) as db:
        yield db
