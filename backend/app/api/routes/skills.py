from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.api.dependencies import get_db, get_current_active_user
from app.models.user import User, StudentProfile, JobRole
from app.models.skills import Skill, RoleSkillRequirement, StudentSkill
from app.services.gap_analyzer import calculate_gap

router = APIRouter()

@router.get("/analyze")
def analyze_skill_gap(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_active_user)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile or not profile.target_role_id:
        raise HTTPException(status_code=400, detail="Target role not set. Set a goal first.")

    # 1. Fetch Role Requirements
    role_reqs = db.query(RoleSkillRequirement).filter(RoleSkillRequirement.role_id == profile.target_role_id).all()
    requirements_data = []
    
    # We'll preload some mock data if DB is empty for demo purposes
    if not role_reqs:
        # Assuming Software Developer for demo
        requirements_data = [
            {"skill_name": "Python", "required_proficiency": 7, "importance": "mandatory"},
            {"skill_name": "React", "required_proficiency": 6, "importance": "mandatory"},
            {"skill_name": "SQL", "required_proficiency": 5, "importance": "mandatory"},
            {"skill_name": "Docker", "required_proficiency": 4, "importance": "preferred"},
            {"skill_name": "Communication", "required_proficiency": 8, "importance": "mandatory"},
            {"skill_name": "System Design", "required_proficiency": 5, "importance": "preferred"},
        ]
    else:
        for r in role_reqs:
            s_name = db.query(Skill).filter(Skill.id == r.skill_id).first().name
            requirements_data.append({
                "skill_name": s_name,
                "required_proficiency": r.required_proficiency,
                "importance": r.importance_level
            })

    # 2. Fetch Student Skills
    student_skills_db = db.query(StudentSkill).filter(StudentSkill.student_id == profile.id).all()
    student_data = []
    
    if not student_skills_db:
         # Mock beginner state
         student_data = [
             {"skill_name": "Python", "proficiency": 3, "confidence": 0.9},
             {"skill_name": "Communication", "proficiency": 6, "confidence": 0.8}
         ]
    else:
        for s in student_skills_db:
            s_name = db.query(Skill).filter(Skill.id == s.skill_id).first().name
            student_data.append({
                "skill_name": s_name,
                "proficiency": s.current_proficiency,
                "confidence": s.confidence_score
            })
            
    # 3. Calculate Gaps
    analysis = calculate_gap(student_data, requirements_data)
    
    # Include target role name for UI
    role_name = db.query(JobRole).filter(JobRole.id == profile.target_role_id).first().title
    analysis["target_role"] = role_name
    
    return analysis
