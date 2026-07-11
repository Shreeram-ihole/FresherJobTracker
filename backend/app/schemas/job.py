from datetime import datetime
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field, HttpUrl


class JobType(StrEnum):
    Remote = "Remote"
    Hybrid = "Hybrid"
    Onsite = "Onsite"


class JobBase(BaseModel):
    title: str = Field(min_length=1, max_length=180)
    company: str = Field(min_length=1, max_length=180)
    location: str = Field(min_length=1, max_length=180)
    type: JobType
    description: str = Field(min_length=1)
    required_skills: str | None = None
    experience_range: str = Field(min_length=1, max_length=80)
    apply_link: HttpUrl
    is_active: bool = True


class JobCreate(JobBase):
    pass


class JobUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=180)
    company: str | None = Field(default=None, min_length=1, max_length=180)
    location: str | None = Field(default=None, min_length=1, max_length=180)
    type: JobType | None = None
    description: str | None = Field(default=None, min_length=1)
    required_skills: str | None = None
    experience_range: str | None = Field(default=None, min_length=1, max_length=80)
    apply_link: HttpUrl | None = None
    is_active: bool | None = None


class JobRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    company: str
    location: str
    type: JobType
    description: str
    required_skills: str | None = None
    experience_range: str
    apply_link: str
    posted_by: int | None = None
    is_active: bool
    created_at: datetime


class JobListResponse(BaseModel):
    items: list[JobRead]
    total: int
    page: int
    limit: int
