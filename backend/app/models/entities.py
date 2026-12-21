from datetime import UTC, date, datetime

from sqlalchemy import Enum, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def now():
    return datetime.now(UTC)


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(unique=True)
    hashed_password: Mapped[str | None]
    google_sub: Mapped[str | None] = mapped_column(unique=True)
    is_verified: Mapped[bool] = mapped_column(default=False)
    token_version: Mapped[int] = mapped_column(default=0)
    created_at: Mapped[datetime] = mapped_column(default=now)

    boards: Mapped[list["Board"]] = relationship(passive_deletes="all")
    tokens: Mapped[list["AuthToken"]] = relationship(passive_deletes="all")


class AuthToken(Base):
    __tablename__ = "auth_tokens"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    token_hash: Mapped[str] = mapped_column(unique=True)
    purpose: Mapped[str] = mapped_column(
        Enum("verify_email", "reset_password", create_constraint=True)
    )
    expires_at: Mapped[datetime]
    used_at: Mapped[datetime | None]
    created_at: Mapped[datetime] = mapped_column(default=now)


class CardInfo:
    cover_image: Mapped[str | None]
    due_time: Mapped[str | None]
    contact_email: Mapped[str] = mapped_column(default="", server_default="")


class GroupInfo(CardInfo):
    description: Mapped[str] = mapped_column(default="", server_default="")
    due_date: Mapped[date | None]


class Board(GroupInfo, Base):
    __tablename__ = "boards"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    owner_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    lists: Mapped[list["TaskList"]] = relationship(
        cascade="all, delete-orphan", order_by="TaskList.position,TaskList.id"
    )


class TaskList(GroupInfo, Base):
    __tablename__ = "lists"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    board_id: Mapped[int] = mapped_column(
        ForeignKey("boards.id", ondelete="CASCADE"), index=True
    )
    position: Mapped[int]
    tasks: Mapped[list["Task"]] = relationship(
        cascade="all, delete-orphan", order_by="Task.id"
    )


class Task(CardInfo, Base):
    location: Mapped[str] = mapped_column(default="", server_default="")
    assignee: Mapped[str] = mapped_column(default="", server_default="")
    __tablename__ = "tasks"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str]
    description: Mapped[str] = mapped_column(default="")
    due_date: Mapped[date | None]
    priority: Mapped[str] = mapped_column(
        Enum("low", "medium", "high", create_constraint=True), default="medium"
    )
    status: Mapped[str] = mapped_column(
        Enum("todo", "done", create_constraint=True), default="todo"
    )
    list_id: Mapped[int] = mapped_column(
        ForeignKey("lists.id", ondelete="CASCADE"), index=True
    )
    parent_task_id: Mapped[int | None] = mapped_column(
        ForeignKey("tasks.id", ondelete="CASCADE"), index=True
    )
    created_at: Mapped[datetime] = mapped_column(default=now)
