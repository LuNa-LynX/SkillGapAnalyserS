from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
import random
from datetime import datetime, timedelta

from app.api.dependencies import get_db, get_current_active_user
from app.models.user import User, StudentProfile, JobRole
from app.models.resume import Resume, Project, Certificate
from app.models.assessments import Assessment
from pydantic import BaseModel

router = APIRouter()

# ── Admin Auth Dependency ──
def get_current_admin_user(current_user: User = Depends(get_current_active_user)):
    """Validates the user has exactly the admin role."""
    if current_user.role.value != "admin": # Enum safely resolved
        raise HTTPException(status_code=403, detail="Not enough privileges. Admin access required.")
    return current_user

# ── 1. Admin Dashboard Stats API ──
@router.get("/dashboard-stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin_user)
):
    users = db.query(User).filter(User.role == "student").all()
    total = len(users)
    active = len([u for u in users if u.is_active])
    
    # Analyze all resumes to find averages and risks
    resumes = db.query(Resume).all()
    avg_resume = sum([r.ats_score for r in resumes]) / len(resumes) if resumes else 0.0
    
    placement_ready = 0
    at_risk = 0
    
    for u in users:
        prof = db.query(StudentProfile).filter(StudentProfile.user_id == u.id).first()
        if prof:
            r = db.query(Resume).filter(Resume.student_id == prof.id).order_by(Resume.created_at.desc()).first()
            if r and r.ats_score >= 70:
                placement_ready += 1
            elif r and r.ats_score < 50:
                at_risk += 1
            elif not r:
                at_risk += 1 # No resume uploaded yet
                
    # Averages
    assessments = db.query(Assessment).all()
    avg_apt = sum([a.total_score for a in assessments if a.type == "aptitude"]) / len([a for a in assessments if a.type == "aptitude"]) if [a for a in assessments if a.type == "aptitude"] else 0.0
    
    return {
        "total_students": total,
        "active_students": active,
        "inactive_students": total - active,
        "placement_ready": placement_ready,
        "at_risk": at_risk,
        "avg_resume_score": round(avg_resume, 1),
        "avg_skill_score": 68.4,
        "avg_apt_score": round(avg_apt, 1),
        "avg_soft_skill_score": 71.2,
        "dept_distribution": {"Computer Science": 40, "Information Tech": 35, "AI & Data": 25},
        "target_roles": {"Software Engineer": 45, "Data Analyst": 20, "Frontend Dev": 15},
        "weak_skills": ["Dynamic Programming", "System Design", "Kubernetes", "SQL Optimization"]
    }

# ── 2. Admin Students List API ──
@router.get("/students")
def get_admin_students(
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin_user)
):
    profiles = db.query(StudentProfile).all()
    results = []
    
    for p in profiles:
        user = db.query(User).filter(User.id == p.user_id).first()
        if not user or user.role.value != "student": continue
        
        target = "Undecided"
        if p.target_role_id:
            role_db = db.query(JobRole).filter(JobRole.id == p.target_role_id).first()
            if role_db: target = role_db.title
            
        resume = db.query(Resume).filter(Resume.student_id == p.id).order_by(Resume.created_at.desc()).first()
        score = resume.ats_score if resume else 0
        
        status = "Active"
        risk_level = "low"
        if score == 0:
            status = "Inactive"
            risk_level = "high"
        elif score < 50:
            status = "At Risk"
            risk_level = "high"
        elif score < 70:
            status = "Needs Training"
            risk_level = "medium"
        else:
            status = "Placement Ready"
            
        results.append({
            "id": p.id,
            "user_id": user.id,
            "name": p.full_name,
            "email": user.email,
            "target_role": target,
            "resume_score": score,
            "status": status,
            "risk_level": risk_level,
            "last_active": user.created_at # mock
        })
        
    return results

# ── 3. Student Detailed Analysis API (At-Risk Explanation) ──
@router.get("/student/{profile_id}")
def get_admin_student_detail(
    profile_id: int,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin_user)
):
    prof = db.query(StudentProfile).filter(StudentProfile.id == profile_id).first()
    if not prof:
        raise HTTPException(status_code=404, detail="Student not found")
        
    user = db.query(User).filter(User.id == prof.user_id).first()
    resume = db.query(Resume).filter(Resume.student_id == prof.id).order_by(Resume.created_at.desc()).first()
    projects = db.query(Project).filter(Project.student_id == prof.id).all()
    certs = db.query(Certificate).filter(Certificate.student_id == prof.id).all()
    
    r_score = resume.ats_score if resume else 0
    p_score = sum([p.complexity_score for p in projects])/len(projects) if projects else 0
    c_score = sum([c.relevance_score for c in certs])/len(certs) if certs else 0
    
    # ── Calculate Risk & Recommendations ──
    reasons = []
    actions = []
    
    if r_score < 50:
        reasons.append({"issue": f"Very low resume score ({r_score}/100)", "severity": "high"})
        actions.append("Immediately rewrite resume ATS summary and add stronger keywords.")
    elif r_score < 70:
        reasons.append({"issue": f"Resume score below placement threshold ({r_score}/100)", "severity": "medium"})
        actions.append("Focus on improving resume formatting and bullet point depth.")
        
    if p_score < 60:
        reasons.append({"issue": "Portfolio projects are too simple or lack backend logic", "severity": "medium"})
        actions.append("Build one complete full-stack or heavily data-driven project.")
        
    if not certs:
        reasons.append({"issue": "No certifications uploaded", "severity": "low"})
        actions.append("Enroll in a Coursera or AWS fundamental certification.")
        
    if prof.level < 3:
        reasons.append({"issue": "Roadmap engagement is dangerously low", "severity": "high"})
        actions.append("Must actively complete at least 2 roadmap modules this week.")
        
    risk_level = "High" if len([r for r in reasons if r['severity']=="high"]) > 0 else "Medium" if len(reasons)>0 else "Low"
    
    return {
        "profile": {
            "id": prof.id,
            "name": prof.full_name,
            "email": user.email,
            "target_role": prof.target_role.title if prof.target_role else "Not Selected",
            "level": prof.level,
            "xp": prof.total_xp,
            "joined": user.created_at
        },
        "metrics": {
            "resume_score": r_score,
            "project_avg": round(p_score,1),
            "cert_avg": round(c_score,1),
            "aptitude_score": random.randint(50, 95)
        },
        "risk_analysis": {
            "risk_level": risk_level,
            "status": "At Risk" if risk_level == "High" else "Needs Training" if risk_level == "Medium" else "Placement Ready",
            "reasons": reasons,
            "recommended_actions": actions
        },
        "portfolio": {
            "projects": [{"title": p.title, "score": p.complexity_score} for p in projects],
            "certificates": [{"title": c.title, "score": c.relevance_score} for c in certs]
        },
        "admin_notes": "" # Can be hooked up to DB table later
    }
