from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base

class Resume(Base):
    __tablename__ = "resumes"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("student_profiles.id"))
    file_path = Column(String, nullable=False)
    ats_score = Column(Float, default=0.0)
    analysis_summary = Column(JSON, nullable=True) # Contains missing sections, keyword suggestions, etc.
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    student = relationship("StudentProfile", back_populates="resumes")

class Project(Base):
    __tablename__ = "projects"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("student_profiles.id"))
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    tech_stack = Column(JSON, nullable=True)
    complexity_score = Column(Float, default=0.0)
    relevance_score = Column(Float, default=0.0)
    
class Certificate(Base):
    __tablename__ = "certificates"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("student_profiles.id"))
    title = Column(String, nullable=False)
    issuer = Column(String, nullable=False)
    relevance_score = Column(Float, default=0.0)
    file_path = Column(String, nullable=True)   # Path to uploaded certificate image/PDF

