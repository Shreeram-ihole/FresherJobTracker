import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from app.database import SessionLocal, init_db
from app.models.job import Job
from app.models.user import User


JOBS = [
    {
        "title": "Junior Full Stack Developer",
        "company": "PixelForge Labs",
        "location": "Bengaluru",
        "type": "Hybrid",
        "description": "Build React interfaces and FastAPI services for internal SaaS tools with mentorship from senior engineers.",
        "required_skills": "React, JavaScript, Python, SQL",
        "experience_range": "0-1 years",
        "apply_link": "https://example.com/jobs/junior-full-stack-developer",
    },
    {
        "title": "Graduate Software Engineer",
        "company": "CloudNova Systems",
        "location": "Remote",
        "type": "Remote",
        "description": "Entry-level engineering role for freshers interested in APIs, backend services, testing, and cloud deployments.",
        "required_skills": "Python, REST APIs, Git, PostgreSQL",
        "experience_range": "0-1 years",
        "apply_link": "https://example.com/jobs/graduate-software-engineer",
    },
    {
        "title": "Frontend Developer Intern",
        "company": "HireLoop",
        "location": "Bengaluru",
        "type": "Onsite",
        "description": "Create responsive dashboards, reusable components, and user flows for a hiring analytics product.",
        "required_skills": "HTML, CSS, JavaScript, React",
        "experience_range": "0-6 months",
        "apply_link": "https://example.com/jobs/frontend-developer-intern",
    },
    {
        "title": "Associate Backend Developer",
        "company": "DataMint Technologies",
        "location": "Hyderabad",
        "type": "Hybrid",
        "description": "Work on database-backed APIs, background jobs, and reporting endpoints for business applications.",
        "required_skills": "Python, FastAPI, SQLAlchemy, PostgreSQL",
        "experience_range": "0-1 years",
        "apply_link": "https://example.com/jobs/associate-backend-developer",
    },
    {
        "title": "Junior QA Automation Engineer",
        "company": "TestGrid AI",
        "location": "Pune",
        "type": "Hybrid",
        "description": "Write automated tests, validate releases, and collaborate with developers on product quality.",
        "required_skills": "JavaScript, Playwright, API Testing, Git",
        "experience_range": "0-1 years",
        "apply_link": "https://example.com/jobs/junior-qa-automation-engineer",
    },
]


def main():
    init_db()
    db = SessionLocal()
    try:
        poster = db.query(User).filter(User.is_admin.is_(True)).first()
        inserted = 0
        for item in JOBS:
            exists = db.query(Job).filter(Job.title == item["title"], Job.company == item["company"]).first()
            if exists:
                continue
            db.add(Job(**item, is_active=True, posted_by=poster.id if poster else None))
            inserted += 1
        db.commit()
        print(f"Seeded {inserted} jobs.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
