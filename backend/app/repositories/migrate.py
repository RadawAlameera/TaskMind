from datetime import UTC, datetime

from sqlalchemy import MetaData, inspect, select

from app.core.database import Base
from app.models.entities import AuthToken, Board, Task, TaskList, User


def upgrade(engine):
    inspector = inspect(engine)
    if not inspector.has_table("users") or "token_version" in {
        c["name"] for c in inspector.get_columns("users")
    }:
        return
    tables = [
        User.__table__,
        Board.__table__,
        TaskList.__table__,
        Task.__table__,
        AuthToken.__table__,
    ]
    # Küçük SQLite projesinde eski satırları bellekte tutup şemayı tek işlemde yenile.
    with engine.connect() as conn:
        driver = conn.connection.driver_connection
        previous = driver.autocommit
        driver.autocommit = False
        try:
            with conn.begin():
                old = MetaData()
                old.reflect(
                    conn,
                    only=lambda name, meta: (
                        name in {"users", "boards", "lists", "tasks", "mail_tokens"}
                    ),
                )
                rows = {
                    name: [dict(r) for r in conn.execute(select(table)).mappings()]
                    for name, table in old.tables.items()
                }
                for user in rows["users"]:
                    user.setdefault("is_verified", True)
                    user["token_version"] = user.pop("session_version", 0)
                rows["auth_tokens"] = [
                    dict(
                        user_id=t["user_id"],
                        purpose=t["purpose"].replace("-", "_"),
                        token_hash=t["digest"],
                        expires_at=datetime.fromtimestamp(t["expires"], UTC),
                    )
                    for t in rows.get("mail_tokens", [])
                ]
                old.drop_all(conn)
                Base.metadata.create_all(conn)
                for table in tables:
                    data = rows.get(table.name, [])
                    if data:
                        conn.execute(
                            table.insert(),
                            sorted(
                                data, key=lambda r: r.get("parent_task_id") is not None
                            ),
                        )
        finally:
            driver.autocommit = previous
