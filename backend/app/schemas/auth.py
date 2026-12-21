from pydantic import AliasChoices, BaseModel, EmailStr, Field, field_validator


class Profile(BaseModel):
    id: int
    email: EmailStr
    is_verified: bool


class Address(BaseModel):
    email: EmailStr


class Link(BaseModel):
    token: str = Field(min_length=1, max_length=128)


class Password(BaseModel):
    password: str = Field(min_length=8, max_length=72)

    @field_validator("password")
    @classmethod
    def byte_limit(cls, value):
        if len(value.encode()) > 72:
            raise ValueError("Parola çok uzun.")
        return value


class Credentials(Address, Password):
    pass


class Reset(Link, Password):
    password: str = Field(
        min_length=8,
        max_length=72,
        validation_alias=AliasChoices("new_password", "password"),
    )


class GoogleCredentials(BaseModel):
    id_token: str = Field(
        min_length=1,
        max_length=8192,
        validation_alias=AliasChoices("id_token", "credential"),
    )
