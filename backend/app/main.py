from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import analytics, applications, auth, job_search, jobs, users
from app.config import get_settings
from app.database import init_db

settings = get_settings()

app = FastAPI(title=settings.app_name, version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/health")
def health_check():
    return {"status": "ok", "service": settings.app_name}


app.include_router(auth.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(applications.router, prefix="/api")
app.include_router(jobs.router, prefix="/api")
app.include_router(job_search.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
