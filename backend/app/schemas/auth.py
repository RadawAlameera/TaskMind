from pydantic import BaseModel, EmailStr, Field, field_validator


class Credentials(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)

    @field_validator("password")
    @classmethod
    def byte_limit(cls, value):
        if len(value.encode()) > 72:
            raise ValueError("Parola çok uzun.")
        return value
