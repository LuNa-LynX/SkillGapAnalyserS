from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.api.dependencies import get_db, get_current_active_user
from app.models.user import User, StudentProfile, JobRole
from typing import List

router = APIRouter()

@router.get("/roles")
def get_available_roles(db: Session = Depends(get_db)):
    roles = db.query(JobRole).all()
    return roles

@router.post("/set-target")
def set_target_role(
    role_id: int, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_active_user)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    role = db.query(JobRole).filter(JobRole.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
        
    profile.target_role_id = role.id
    db.commit()
    return {"message": f"Target role successfully set to {role.title}"}

@router.post("/recommend")
def recommend_roles(
    answers: dict, # Contains interest data (e.g. { "coding_interest": 8, "design_interest": 2 })
    db: Session = Depends(get_db)
):
    """
    Mock Recommendation Engine (NLP/Rule-based hybrid emulation).
    Based on student answers, queries the database and scores top 5 roles.
    """
    all_roles = db.query(JobRole).all()
    recommendations = []
    
    # Simple algorithmic mock weighting
    coding_perf = int(answers.get("coding", 5))
    design_perf = int(answers.get("design", 5))
    data_perf = int(answers.get("data", 5))
    
    for r in all_roles:
        score = 50
        title = r.title.lower()
        if "software" in title or "developer" in title:
            score += coding_perf * 5
        elif "design" in title or "ui" in title:
            score += design_perf * 5
        elif "data" in title or "ai" in title or "analyst" in title:
            score += data_perf * 6
            
        recommendations.append({
            "id": r.id,
            "title": r.title,
            "description": r.description,
            "avg_salary": r.avg_salary,
            "match_score": min(score, 98) # Keep it realistic
        })
        
    # Sort and return top 5
    recommendations.sort(key=lambda x: x["match_score"], reverse=True)
    return recommendations[:5]
