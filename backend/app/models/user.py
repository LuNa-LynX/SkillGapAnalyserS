import enum
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Enum, ForeignKey, Float
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base

class UserRole(str, enum.Enum):
    student = "student"
    admin = "admin"

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(Enum(UserRole), default=UserRole.student)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    profile = relationship("StudentProfile", back_populates="user", uselist=False)

class StudentProfile(Base):
    __tablename__ = "student_profiles"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    full_name = Column(String, nullable=False)
    phone = Column(String, nullable=True)
    linkedin_url = Column(String, nullable=True)
    github_url = Column(String, nullable=True)
    target_role_id = Column(Integer, ForeignKey("job_roles.id"), nullable=True)
    
    total_xp = Column(Integer, default=0)
    current_streak = Column(Integer, default=0)
    level = Column(Integer, default=1)
    
    # Relationships
    user = relationship("User", back_populates="profile")
    target_role = relationship("JobRole")
    resumes = relationship("Resume", back_populates="student")
    skills = relationship("StudentSkill", back_populates="student")
    roadmaps = relationship("Roadmap", back_populates="student")

class JobRole(Base):
    __tablename__ = "job_roles"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, unique=True, index=True, nullable=False)
    description = Column(String, nullable=True)
    market_demand = Column(String, nullable=True)
    min_salary = Column(Integer, nullable=True)
    avg_salary = Column(Integer, nullable=True)
    max_salary = Column(Integer, nullable=True)
    
    # We will relate to skills required for this role later
