import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.db.database import engine, Base
from app.models.user import User, StudentProfile, JobRole
from app.models.resume import Resume, Project, Certificate
from app.models.skills import Skill, RoleSkillRequirement, StudentSkill
from app.models.roadmap import Roadmap, RoadmapTask
from app.models.assessments import Assessment
from app.models.gamification import Badge, StudentBadge, ChatbotHistory
from sqlalchemy.orm import Session
from app.core.security import get_password_hash

def init_db():
    print("Creating database tables...")
    # This automatically creates all tables that inherit from Base
    Base.metadata.create_all(bind=engine)
    print("Database tables created.")
    
    with Session(engine) as db:
        # Check if admin already exists
        admin = db.query(User).filter(User.email == "admin@skillgap.com").first()
        if not admin:
            print("Creating default admin user: admin@skillgap.com / admin123")
            admin_user = User(
                email="admin@skillgap.com",
                hashed_password=get_password_hash("admin123"),
                role="admin",
                is_active=True
            )
            db.add(admin_user)
            db.commit()
            
            # Create standard job roles
            print("Adding sample job roles...")
            roles = [
                JobRole(title="Software Developer", description="Builds desktop and web apps.", min_salary=50000, avg_salary=80000, max_salary=150000),
                JobRole(title="Data Analyst", description="Analyzes data and creates reports.", min_salary=45000, avg_salary=70000, max_salary=120000),
                JobRole(title="AI Engineer", description="Builds ML models.", min_salary=70000, avg_salary=110000, max_salary=200000)
            ]
            db.add_all(roles)
            db.commit()
        else:
            print("Database already seeded with base data.")

if __name__ == "__main__":
    init_db()
