from datetime import date, datetime
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field, HttpUrl


class ApplicationSource(StrEnum):
    Naukri = "Naukri"
    LinkedIn = "LinkedIn"
    Indeed = "Indeed"
    CompanySite = "CompanySite"
    Referral = "Referral"
    Other = "Other"


class ApplicationStatus(StrEnum):
    Applied = "Applied"
    Shortlisted = "Shortlisted"
    Interview = "Interview"
    Offer = "Offer"
    Rejected = "Rejected"
    Withdrawn = "Withdrawn"


class ApplicationBase(BaseModel):
    company_name: str = Field(min_length=1, max_length=160)
    role_title: str = Field(min_length=1, max_length=160)
    source: ApplicationSource
    job_link: HttpUrl
    status: ApplicationStatus = ApplicationStatus.Applied
    location: str = Field(min_length=1, max_length=160)
    date_applied: date
    notes: str | None = None
    resume_url: HttpUrl | None = None


class ApplicationCreate(ApplicationBase):
    pass


class ApplicationUpdate(BaseModel):
    company_name: str | None = Field(default=None, min_length=1, max_length=160)
    role_title: str | None = Field(default=None, min_length=1, max_length=160)
    source: ApplicationSource | None = None
    job_link: HttpUrl | None = None
    status: ApplicationStatus | None = None
    location: str | None = Field(default=None, min_length=1, max_length=160)
    date_applied: date | None = None
    notes: str | None = None
    resume_url: HttpUrl | None = None


class ApplicationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    company_name: str
    role_title: str
    source: ApplicationSource
    job_link: str
    status: ApplicationStatus
    location: str
    date_applied: date
    notes: str | None = None
    resume_url: str | None = None
    created_at: datetime
    updated_at: datetime


class ApplicationListResponse(BaseModel):
    items: list[ApplicationRead]
    total: int
    page: int
    limit: int
