from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.api.dependencies import get_db, get_current_active_user
from app.models.user import User, StudentProfile
from app.models.assessments import Assessment
from pydantic import BaseModel
import random

router = APIRouter()

class AssessmentSubmit(BaseModel):
    answers: dict

@router.get("/{assessment_type}/questions")
def get_assessment_questions(assessment_type: str):
    """
    Mocks returning questions based on the assessment type (aptitude or soft_skills).
    """
    if assessment_type == "aptitude":
        return [
            {"id": "q1", "text": "If a train travels 60mph for 2 hours, how far did it go?", "options": ["60", "90", "120", "150"]},
            {"id": "q2", "text": "What is 15% of 200?", "options": ["15", "20", "30", "40"]},
            {"id": "q3", "text": "Solve: 2x + 5 = 15", "options": ["x=3", "x=4", "x=5", "x=10"]}
        ]
    elif assessment_type == "soft_skills":
        return [
            {"id": "q1", "text": "You disagree with a coworker on architecture. You:", "options": ["Argue loudly", "Ignore them", "Schedule a meeting to discuss objectively", "Tell your manager"]},
            {"id": "q2", "text": "A project is running late. You:", "options": ["Hide the fact", "Blame others", "Work 24/7 in secret", "Communicate the delay early and propose a revised timeline"]}
        ]
    else:
        raise HTTPException(status_code=400, detail="Invalid assessment type")

@router.post("/{assessment_type}/submit")
def submit_assessment(
    assessment_type: str, 
    data: AssessmentSubmit, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_active_user)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    
    # Simple deterministic scoring based on mocked correct answers
    correct_answers = {
        "aptitude": {"q1": "120", "q2": "30", "q3": "x=5"},
        "soft_skills": {"q1": "Schedule a meeting to discuss objectively", "q2": "Communicate the delay early and propose a revised timeline"}
    }
    
    if assessment_type not in correct_answers:
         raise HTTPException(status_code=400, detail="Invalid assessment type")
         
    total_q = len(correct_answers[assessment_type])
    correct = 0
    
    detailed_results = {}
    for q_id, ans in data.answers.items():
        if q_id in correct_answers[assessment_type]:
            is_correct = (ans == correct_answers[assessment_type][q_id])
            detailed_results[q_id] = {"correct": is_correct, "user_answer": ans}
            if is_correct: correct += 1
            
    score_percentage = int((correct / total_q) * 100) if total_q > 0 else 0
    feedback = "Excellent grasp of these concepts!" if score_percentage >= 80 else "Needs improvement. Recommend practicing these areas."
    
    # Save to DB
    assessment = Assessment(
        student_id=profile.id,
        type=assessment_type,
        total_score=score_percentage,
        detailed_results={"details": detailed_results, "feedback": feedback}
    )
    db.add(assessment)
    
    # Reward XP for taking a test
    profile.total_xp += (50 + (score_percentage // 2))
    
    db.commit()
    
    return {
        "score": score_percentage,
        "feedback": feedback,
        "xp_earned": 50 + (score_percentage // 2)
    }

@router.get("/")
def get_assessment_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
     profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
     history = db.query(Assessment).filter(Assessment.student_id == profile.id).order_by(Assessment.created_at.desc()).all()
     return history
