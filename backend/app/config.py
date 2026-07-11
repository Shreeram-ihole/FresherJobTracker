import os
from functools import lru_cache

from dotenv import load_dotenv

load_dotenv()


class Settings:
    app_name: str = "FresherJobTracker"
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./fresher_job_tracker.db")
    secret_key: str = os.getenv("SECRET_KEY", "change-me-in-production")
    algorithm: str = "HS256"
    access_token_expire_minutes: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "10080"))
    cors_origins: list[str] = [
        origin.strip()
        for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
        if origin.strip()
    ]
    admin_email: str | None = os.getenv("ADMIN_EMAIL")
    rapidapi_key: str | None = os.getenv("RAPIDAPI_KEY")
    jsearch_host: str = os.getenv("JSEARCH_RAPIDAPI_HOST", "jsearch.p.rapidapi.com")


@lru_cache
def get_settings() -> Settings:
    return Settings()
