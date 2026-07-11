from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.database import get_db
from app.models.application import Application
from app.models.user import User
from app.schemas.application import (
    ApplicationCreate,
    ApplicationListResponse,
    ApplicationRead,
    ApplicationSource,
    ApplicationStatus,
    ApplicationUpdate,
)

router = APIRouter(prefix="/applications", tags=["applications"])


def _get_user_application(db: Session, application_id: int, user_id: int) -> Application:
    application = (
        db.query(Application)
        .filter(Application.id == application_id, Application.user_id == user_id)
        .first()
    )
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found.")
    return application


def _application_data(payload: ApplicationCreate | ApplicationUpdate, exclude_unset: bool = False) -> dict:
    data = payload.model_dump(exclude_unset=exclude_unset)
    for enum_field in ("source", "status"):
        if data.get(enum_field) is not None:
            data[enum_field] = data[enum_field].value
    for url_field in ("job_link", "resume_url"):
        if data.get(url_field) is not None:
            data[url_field] = str(data[url_field])
    return data


@router.get("", response_model=ApplicationListResponse)
def list_applications(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    status_filter: ApplicationStatus | None = Query(default=None, alias="status"),
    source: ApplicationSource | None = None,
    search: str | None = None,
    location: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Application).filter(Application.user_id == current_user.id)

    if status_filter:
        query = query.filter(Application.status == status_filter.value)
    if source:
        query = query.filter(Application.source == source.value)
    if search:
        pattern = f"%{search.strip()}%"
        query = query.filter(or_(Application.company_name.ilike(pattern), Application.role_title.ilike(pattern)))
    if location:
        query = query.filter(Application.location.ilike(f"%{location.strip()}%"))

    total = query.count()
    items = (
        query.order_by(Application.date_applied.desc(), Application.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )
    return {"items": items, "total": total, "page": page, "limit": limit}


@router.post("", response_model=ApplicationRead, status_code=status.HTTP_201_CREATED)
def create_application(
    payload: ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    application = Application(user_id=current_user.id, **_application_data(payload))
    db.add(application)
    db.commit()
    db.refresh(application)
    return application


@router.get("/{application_id}", response_model=ApplicationRead)
def read_application(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return _get_user_application(db, application_id, current_user.id)


@router.patch("/{application_id}", response_model=ApplicationRead)
def update_application(
    application_id: int,
    payload: ApplicationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    application = _get_user_application(db, application_id, current_user.id)
    for field, value in _application_data(payload, exclude_unset=True).items():
        setattr(application, field, value)
    db.add(application)
    db.commit()
    db.refresh(application)
    return application


@router.delete("/{application_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_application(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    application = _get_user_application(db, application_id, current_user.id)
    db.delete(application)
    db.commit()
    return None
