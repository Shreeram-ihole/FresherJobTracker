from sqlalchemy import Column, Date, DateTime, ForeignKey, Index, Integer, String, Text, func
from sqlalchemy.orm import relationship

from app.database import Base


class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    company_name = Column(String(160), nullable=False)
    role_title = Column(String(160), nullable=False)
    source = Column(String(40), nullable=False, index=True)
    job_link = Column(String(1000), nullable=False)
    status = Column(String(40), nullable=False, index=True)
    location = Column(String(160), nullable=False)
    date_applied = Column(Date, nullable=False, index=True)
    notes = Column(Text, nullable=True)
    resume_url = Column(String(1000), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    user = relationship("User", back_populates="applications")


Index("ix_applications_user_date", Application.user_id, Application.date_applied.desc())
