from sqlalchemy import Column, Integer, String, Float, ForeignKey, Enum
from sqlalchemy.orm import relationship
from app.db.database import Base
import enum

class SkillCategory(str, enum.Enum):
    programming = "programming"
    framework = "framework"
    database = "database"
    tool = "tool"
    soft_skill = "soft_skill"
    aptitude = "aptitude"

class Skill(Base):
    __tablename__ = "skills"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    category = Column(Enum(SkillCategory), default=SkillCategory.programming)

class RoleSkillRequirement(Base):
    __tablename__ = "role_skill_requirements"
    
    id = Column(Integer, primary_key=True, index=True)
    role_id = Column(Integer, ForeignKey("job_roles.id"))
    skill_id = Column(Integer, ForeignKey("skills.id"))
    importance_level = Column(String, default="mandatory") # mandatory, preferred
    required_proficiency = Column(Integer, default=5) # 1-10

class StudentSkill(Base):
    __tablename__ = "student_skills"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("student_profiles.id"))
    skill_id = Column(Integer, ForeignKey("skills.id"))
    current_proficiency = Column(Integer, default=1) # 1-10
    confidence_score = Column(Float, default=0.0) # 0.0 - 1.0 (AI certainty)
    evidence_source = Column(String, default="manual") # resume, manual, test
    
    # Relationships
    student = relationship("StudentProfile", back_populates="skills")
    skill = relationship("Skill")
