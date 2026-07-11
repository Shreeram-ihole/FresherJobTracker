from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Index, Integer, String, Text, func
from sqlalchemy.orm import relationship

from app.database import Base


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(180), nullable=False)
    company = Column(String(180), nullable=False)
    location = Column(String(180), nullable=False, index=True)
    type = Column(String(40), nullable=False, index=True)
    description = Column(Text, nullable=False)
    required_skills = Column(Text, nullable=True)
    experience_range = Column(String(80), nullable=False)
    apply_link = Column(String(1000), nullable=False)
    posted_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    is_active = Column(Boolean, nullable=False, default=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    poster = relationship("User", back_populates="posted_jobs")


Index("ix_jobs_active_created", Job.is_active, Job.created_at.desc())
