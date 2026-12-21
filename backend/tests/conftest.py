import os
import secrets

import pytest
from fastapi.testclient import TestClient

os.environ["DATABASE_URL"] = "sqlite://"
os.environ["JWT_SECRET"] = secrets.token_hex(32)
os.environ["GEMINI_API_KEY"] = ""


@pytest.fixture
def client():
    from app.core.database import Base, engine
    from app.main import app

    Base.metadata.drop_all(engine)
    with TestClient(app) as client:
        yield client
    engine.dispose()
