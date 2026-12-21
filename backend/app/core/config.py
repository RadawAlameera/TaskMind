from pathlib import Path

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ROOT / ".env", extra="ignore")
    jwt_secret: SecretStr = Field(min_length=32)
    gemini_api_key: SecretStr | None = None
    gemini_model: str = ""
    access_token_expire_minutes: int = Field(default=480, gt=0)
    cors_origin: str = "http://localhost:5173"
    google_client_id: str = ""
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: SecretStr = SecretStr("")
    mail_from: str = "TaskMind <noreply@localhost>"
    frontend_url: str = "http://localhost:5173"
    database_url: str = f"sqlite:///{ROOT / 'taskmind.db'}"


settings = Settings()
