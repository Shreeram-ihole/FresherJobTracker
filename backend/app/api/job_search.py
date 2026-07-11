from urllib.parse import quote_plus

import httpx
from fastapi import APIRouter, Query

from app.config import get_settings
from app.schemas.job_search import (
    DirectApplyLink,
    DirectApplyResponse,
    ExternalJobSuggestion,
    JobSearchSuggestions,
    PlatformSearchLink,
)

router = APIRouter(prefix="/job-search", tags=["job-search"])
settings = get_settings()

GENERIC_ROLE_WORDS = {
    "developer",
    "engineer",
    "job",
    "jobs",
    "role",
    "fresher",
    "junior",
    "associate",
    "trainee",
    "intern",
}

SENIOR_WORDS = {"senior", "sr", "lead", "principal", "manager", "architect", "head"}
LOCATION_ALIASES = {
    "bengaluru": {"bengaluru", "bangalore"},
    "bangalore": {"bengaluru", "bangalore"},
}


def _platform_links(role: str, location: str | None) -> list[PlatformSearchLink]:
    role_q = quote_plus(role)
    location_q = quote_plus(location or "India")
    google_q = quote_plus(f'{role} fresher OR junior jobs {location or "India"}')

    return [
        PlatformSearchLink(
            platform="LinkedIn",
            url=f"https://www.linkedin.com/jobs/search/?keywords={role_q}%20fresher&location={location_q}",
            note="Opens LinkedIn Jobs with fresher-focused keywords.",
        ),
        PlatformSearchLink(
            platform="Naukri",
            url=f"https://www.naukri.com/{role_q}-fresher-jobs?k={role_q}%20fresher&l={location_q}",
            note="Opens a Naukri search for fresher roles.",
        ),
        PlatformSearchLink(
            platform="Indeed",
            url=f"https://in.indeed.com/jobs?q={role_q}%20fresher&l={location_q}",
            note="Opens Indeed India with role and location filters.",
        ),
        PlatformSearchLink(
            platform="Internshala",
            url=f"https://internshala.com/jobs/keywords-{role_q}/",
            note="Useful for fresher jobs and internships.",
        ),
        PlatformSearchLink(
            platform="Wellfound",
            url=f"https://wellfound.com/jobs?query={role_q}",
            note="Startup jobs search.",
        ),
        PlatformSearchLink(
            platform="Google Jobs Search",
            url=f"https://www.google.com/search?q={google_q}",
            note="Broad search across company career pages and job boards.",
        ),
    ]


def _matches(job: dict, role: str, location: str | None) -> bool:
    haystack = " ".join(
        str(job.get(key, ""))
        for key in ("title", "company_name", "candidate_required_location", "location", "tags")
    ).lower()

    role_words = [word for word in role.lower().replace("-", " ").split() if len(word) > 2]
    specific_words = [word for word in role_words if word not in GENERIC_ROLE_WORDS]
    required_words = specific_words or role_words
    role_match = bool(required_words) and all(word in haystack for word in required_words)

    if not any(word in role.lower() for word in SENIOR_WORDS) and any(word in haystack for word in SENIOR_WORDS):
        return False

    if not location:
        location_match = True
    else:
        clean_location = location.lower().strip()
        if clean_location in {"remote", "work from home", "wfh"}:
            location_match = "remote" in haystack or "work from home" in haystack
        else:
            allowed_locations = LOCATION_ALIASES.get(clean_location, {clean_location})
            location_match = any(place in haystack for place in allowed_locations)

    return role_match and location_match


def _fetch_remotive(role: str, location: str | None) -> list[ExternalJobSuggestion]:
    suggestions: list[ExternalJobSuggestion] = []
    url = "https://remotive.com/api/remote-jobs"
    try:
        with httpx.Client(timeout=8.0, follow_redirects=True) as client:
            response = client.get(url, params={"search": role})
            response.raise_for_status()
            for job in response.json().get("jobs", [])[:25]:
                if not _matches(job, role, location):
                    continue
                suggestions.append(
                    ExternalJobSuggestion(
                        title=job.get("title", "Untitled role"),
                        company=job.get("company_name", "Unknown company"),
                        location=job.get("candidate_required_location") or "Remote",
                        type=job.get("job_type") or "Remote",
                        source="Remotive",
                        apply_link=job.get("url", ""),
                        posted_at=job.get("publication_date"),
                        match_reason="Matched your role keywords from a public remote-jobs feed.",
                    )
                )
    except httpx.HTTPError:
        return []
    return suggestions


def _fetch_arbeitnow(role: str, location: str | None) -> list[ExternalJobSuggestion]:
    suggestions: list[ExternalJobSuggestion] = []
    try:
        with httpx.Client(timeout=8.0, follow_redirects=True) as client:
            response = client.get("https://www.arbeitnow.com/api/job-board-api")
            response.raise_for_status()
            for job in response.json().get("data", [])[:100]:
                normalized = {
                    "title": job.get("title"),
                    "company_name": job.get("company_name"),
                    "location": job.get("location"),
                    "tags": " ".join(job.get("tags") or []),
                }
                if not _matches(normalized, role, location):
                    continue
                suggestions.append(
                    ExternalJobSuggestion(
                        title=job.get("title", "Untitled role"),
                        company=job.get("company_name", "Unknown company"),
                        location=job.get("location") or "Not specified",
                        type="Remote" if job.get("remote") else "Onsite/Hybrid",
                        source="Arbeitnow",
                        apply_link=job.get("url", ""),
                        posted_at=str(job.get("created_at")) if job.get("created_at") else None,
                        match_reason="Matched your role keywords from a public job-board feed.",
                    )
                )
    except httpx.HTTPError:
        return []
    return suggestions


def _job_location(job: dict) -> str:
    parts = [
        job.get("job_city"),
        job.get("job_state"),
        job.get("job_country"),
    ]
    location = ", ".join(str(part) for part in parts if part)
    return location or job.get("job_location") or "Not specified"


def _job_salary(job: dict) -> str | None:
    min_salary = job.get("job_min_salary")
    max_salary = job.get("job_max_salary")
    currency = job.get("job_salary_currency")
    period = job.get("job_salary_period")
    if min_salary and max_salary:
        return f"{currency or ''} {min_salary}-{max_salary} {period or ''}".strip()
    return None


def _direct_apply_from_jsearch(role: str, location: str | None, limit: int) -> list[DirectApplyLink]:
    if not settings.rapidapi_key:
        return []

    query = f"{role} fresher jobs"
    if location:
        query = f"{query} in {location}"

    headers = {
        "X-RapidAPI-Key": settings.rapidapi_key,
        "X-RapidAPI-Host": settings.jsearch_host,
    }
    params = {
        "query": query,
        "page": "1",
        "num_pages": "1",
        "country": "in",
        "date_posted": "month",
    }

    links: list[DirectApplyLink] = []
    with httpx.Client(timeout=12.0, follow_redirects=True) as client:
        response = client.get(f"https://{settings.jsearch_host}/search", headers=headers, params=params)
        response.raise_for_status()
        for job in response.json().get("data", []):
            normalized_job = {
                "title": job.get("job_title"),
                "company_name": job.get("employer_name"),
                "location": _job_location(job),
                "tags": f"{job.get('job_description') or ''} {job.get('job_employment_type') or ''}",
            }
            if not _matches(normalized_job, role, location):
                continue

            apply_options = job.get("apply_options") or []
            direct_options = [option for option in apply_options if option.get("is_direct")]
            selected_options = direct_options or apply_options[:1]

            if not selected_options and job.get("job_apply_link"):
                selected_options = [
                    {
                        "publisher": job.get("job_publisher") or "Job source",
                        "apply_link": job.get("job_apply_link"),
                        "is_direct": bool(job.get("job_apply_is_direct")),
                    }
                ]

            for option in selected_options:
                apply_link = option.get("apply_link")
                if not apply_link:
                    continue
                is_direct = bool(option.get("is_direct"))
                links.append(
                    DirectApplyLink(
                        title=job.get("job_title", "Untitled role"),
                        company=job.get("employer_name", "Unknown company"),
                        location=_job_location(job),
                        source=option.get("publisher") or job.get("job_publisher") or "Job source",
                        apply_link=apply_link,
                        is_direct=is_direct,
                        employment_type=job.get("job_employment_type"),
                        posted_at=job.get("job_posted_at_datetime_utc") or job.get("job_posted_at"),
                        salary=_job_salary(job),
                        match_reason="Direct apply option found." if is_direct else "Apply link found from the job source.",
                    )
                )
                if len(links) >= limit:
                    return links
    return links


@router.get("/suggestions", response_model=JobSearchSuggestions)
def smart_job_suggestions(
    role: str = Query(..., min_length=2, max_length=120),
    location: str | None = Query(default=None, max_length=120),
):
    clean_role = role.strip()
    clean_location = location.strip() if location else None
    external_jobs = _fetch_remotive(clean_role, clean_location) + _fetch_arbeitnow(clean_role, clean_location)

    # Public feeds can overlap, so de-duplicate by apply link.
    unique_jobs = []
    seen_links = set()
    for job in external_jobs:
        if job.apply_link in seen_links:
            continue
        seen_links.add(job.apply_link)
        unique_jobs.append(job)

    return JobSearchSuggestions(
        query=clean_role,
        location=clean_location,
        search_links=_platform_links(clean_role, clean_location),
        external_jobs=unique_jobs[:12],
    )


@router.get("/direct-apply", response_model=DirectApplyResponse)
def direct_apply_links(
    role: str = Query(..., min_length=2, max_length=120),
    location: str | None = Query(default=None, max_length=120),
    limit: int = Query(default=8, ge=1, le=20),
):
    clean_role = role.strip()
    clean_location = location.strip() if location else None

    if not settings.rapidapi_key:
        return DirectApplyResponse(
            query=clean_role,
            location=clean_location,
            provider_configured=False,
            setup_message=(
                "Direct apply results are not connected yet. Use the platform searches below, or connect a job-data provider to show verified apply links here."
            ),
            direct_links=[],
        )

    try:
        links = _direct_apply_from_jsearch(clean_role, clean_location, limit)
    except httpx.HTTPError:
        links = []

    return DirectApplyResponse(
        query=clean_role,
        location=clean_location,
        provider_configured=True,
        setup_message=None if links else "No direct apply links were returned for this search. Try a broader role or location.",
        direct_links=links,
    )
