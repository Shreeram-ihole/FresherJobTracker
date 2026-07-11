from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.database import get_db
from app.models.application import Application
from app.models.user import User
from app.schemas.application import ApplicationSource, ApplicationStatus

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/summary")
def application_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total = db.query(func.count(Application.id)).filter(Application.user_id == current_user.id).scalar() or 0

    status_counts = dict.fromkeys([status.value for status in ApplicationStatus], 0)
    source_counts = dict.fromkeys([source.value for source in ApplicationSource], 0)

    for status_value, count in (
        db.query(Application.status, func.count(Application.id))
        .filter(Application.user_id == current_user.id)
        .group_by(Application.status)
        .all()
    ):
        status_counts[status_value] = count

    for source_value, count in (
        db.query(Application.source, func.count(Application.id))
        .filter(Application.user_id == current_user.id)
        .group_by(Application.source)
        .all()
    ):
        source_counts[source_value] = count

    return {
        "total_applications": total,
        "by_status": status_counts,
        "by_source": source_counts,
    }
