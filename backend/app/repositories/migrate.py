from sqlalchemy import DDL, MetaData, Table, inspect, literal, select

from app.models.entities import User


def upgrade(engine):
    if not inspect(engine).has_table("users"):
        return
    old = Table("users", MetaData(), autoload_with=engine)
    if "google_sub" in old.c:
        return
    # SQLite şema güncellemesini tek işlemde yap. Eski hesapların erişimini koru.
    new = User.__table__.to_metadata(MetaData(), name="users_next")
    with engine.begin() as conn:
        conn.execute(DDL("BEGIN IMMEDIATE"))
        new.create(conn)
        columns = [c.name for c in old.columns]
        values = list(old.c)
        if "is_verified" not in old.c:
            columns.extend(["is_verified", "session_version"])
            values.extend([literal(True), literal(0)])
        conn.execute(new.insert().from_select(columns, select(*values)))
        old.drop(conn)
        conn.execute(DDL("ALTER TABLE users_next RENAME TO users"))
