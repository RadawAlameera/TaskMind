from sqlalchemy import DDL, MetaData, Table, inspect, literal, select

from app.models.entities import User


def upgrade(engine):
    if not inspect(engine).has_table("users"):
        return
    old = Table("users", MetaData(), autoload_with=engine)
    if "is_verified" in old.c:
        return
    # SQLite şema güncellemesini tek işlemde yap. Eski hesapların erişimini koru.
    new = User.__table__.to_metadata(MetaData(), name="users_next")
    with engine.begin() as conn:
        conn.execute(DDL("BEGIN IMMEDIATE"))
        new.create(conn)
        columns = [c.name for c in old.columns]
        conn.execute(
            new.insert().from_select(
                columns + ["is_verified", "session_version"],
                select(*old.c, literal(True), literal(0)),
            )
        )
        old.drop(conn)
        conn.execute(DDL("ALTER TABLE users_next RENAME TO users"))
