from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserBase(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    target_roles: str | None = None
    preferred_locations: str | None = None
    tech_stack: str | None = None


class UserCreate(UserBase):
    password: str = Field(min_length=8, max_length=128)


class UserUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    target_roles: str | None = None
    preferred_locations: str | None = None
    tech_stack: str | None = None


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    target_roles: str | None = None
    preferred_locations: str | None = None
    tech_stack: str | None = None
    is_admin: bool
    created_at: datetime
