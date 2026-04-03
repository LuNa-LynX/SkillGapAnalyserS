from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base

class Roadmap(Base):
    __tablename__ = "roadmaps"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("student_profiles.id"))
    role_id = Column(Integer, ForeignKey("job_roles.id"))
    status = Column(String, default="active") # active, completed
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    student = relationship("StudentProfile", back_populates="roadmaps")
    tasks = relationship("RoadmapTask", back_populates="roadmap")

class RoadmapTask(Base):
    __tablename__ = "roadmap_tasks"
    
    id = Column(Integer, primary_key=True, index=True)
    roadmap_id = Column(Integer, ForeignKey("roadmaps.id"))
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    task_type = Column(String, default="learn") # learn, practice, project
    status = Column(String, default="pending") # pending, in_progress, done
    xp_reward = Column(Integer, default=10)
    order_index = Column(Integer, default=0)
    
    # Relationships
    roadmap = relationship("Roadmap", back_populates="tasks")
