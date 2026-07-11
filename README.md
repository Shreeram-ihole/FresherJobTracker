# FresherJobTracker

FresherJobTracker is a full-stack web app for freshers who want one place to track job applications from Naukri, LinkedIn, Indeed, company career pages, referrals, and other sources. It also includes a small curated junior/fresher job board plus analytics for application status and source distribution.

## Tech Stack

- Backend: Python, FastAPI, SQLAlchemy, Pydantic, JWT auth, passlib/bcrypt, python-dotenv
- Database: SQLite for local development, PostgreSQL-ready through `DATABASE_URL`
- Frontend: React, Vite, React Router, axios, Recharts, lucide-react, CSS

## Project Structure

```text
backend/
  app/
    api/
    core/
    models/
    schemas/
    main.py
  scripts/seed_admin.py
  requirements.txt
frontend/
  src/
    api/
    components/
    context/
    pages/
    utils/
  package.json
```

## Backend Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

The API runs at `http://localhost:8000`. Interactive docs are available at `http://localhost:8000/docs`.

Example backend `.env`:

```env
DATABASE_URL=sqlite:///./fresher_job_tracker.db
SECRET_KEY=replace_with_a_long_random_secret
CORS_ORIGINS=http://localhost:5173
ACCESS_TOKEN_EXPIRE_MINUTES=10080
ADMIN_EMAIL=admin@example.com
RAPIDAPI_KEY=optional_key_for_direct_apply_links
JSEARCH_RAPIDAPI_HOST=jsearch.p.rapidapi.com
```

For PostgreSQL with the included `psycopg` driver, set:

```env
DATABASE_URL=postgresql+psycopg://user:password@host:port/dbname
```

## Seed Admin User

The signup flow automatically makes the `ADMIN_EMAIL` user an admin. You can also seed or reset the first admin:

```bash
cd backend
set ADMIN_EMAIL=admin@example.com
set ADMIN_PASSWORD=Admin@12345
python scripts/seed_admin.py
```

Default seed credentials when env vars are not provided:

- Email: `admin@example.com`
- Password: `Admin@12345`

## Frontend Setup

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173`.

Example frontend `.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

## Core API Routes

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/users/me`
- `PATCH /api/users/me`
- `GET /api/applications`
- `POST /api/applications`
- `GET /api/applications/{id}`
- `PATCH /api/applications/{id}`
- `DELETE /api/applications/{id}`
- `GET /api/jobs`
- `POST /api/jobs` admin only
- `PATCH /api/jobs/{id}` admin only
- `DELETE /api/jobs/{id}` admin only
- `GET /api/job-search/suggestions`
- `GET /api/job-search/direct-apply`
- `GET /api/analytics/summary`

## Direct Apply Links

The Jobs page has a Smart Finder. It always creates real platform search links for LinkedIn, Naukri, Indeed, Internshala, Wellfound, and Google Jobs Search.

For direct apply links, configure a job-search provider key:

```env
RAPIDAPI_KEY=your_rapidapi_key
JSEARCH_RAPIDAPI_HOST=jsearch.p.rapidapi.com
```

After adding the key, restart the backend. Direct apply cards will appear when the provider returns direct apply options for the user’s role and location.

## Verification

The generated project was checked with:

- Backend syntax compilation
- FastAPI smoke test for signup, application create/update, analytics, admin job creation, public jobs, and admin-only inactive listings
- Frontend production build with Vite
