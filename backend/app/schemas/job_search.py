from pydantic import BaseModel, HttpUrl


class PlatformSearchLink(BaseModel):
    platform: str
    url: str
    note: str


class ExternalJobSuggestion(BaseModel):
    title: str
    company: str
    location: str | None = None
    type: str | None = None
    source: str
    apply_link: str
    posted_at: str | None = None
    match_reason: str


class DirectApplyLink(BaseModel):
    title: str
    company: str
    location: str | None = None
    source: str
    apply_link: str
    is_direct: bool = False
    employment_type: str | None = None
    posted_at: str | None = None
    salary: str | None = None
    match_reason: str


class JobSearchSuggestions(BaseModel):
    query: str
    location: str | None = None
    search_links: list[PlatformSearchLink]
    external_jobs: list[ExternalJobSuggestion]


class DirectApplyResponse(BaseModel):
    query: str
    location: str | None = None
    provider_configured: bool
    setup_message: str | None = None
    direct_links: list[DirectApplyLink]
