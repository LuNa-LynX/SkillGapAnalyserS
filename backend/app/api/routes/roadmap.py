from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.api.dependencies import get_db, get_current_active_user
from app.models.user import User, StudentProfile
from app.models.roadmap import Roadmap, RoadmapTask
from app.services.gap_analyzer import calculate_gap
from app.services.roadmap_generator import generate_roadmap_from_gaps

router = APIRouter()

@router.post("/generate")
def generate_roadmap(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    """
    Generates a new roadmap for the user based on their current gap analysis.
    """
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile or not profile.target_role_id:
        raise HTTPException(status_code=400, detail="Target role not set.")
        
    # In a real app we would call the skills service logic here directly.
    # We will mock the gap result to generate tasks
    mock_gaps = [
        {"skill_name": "Python", "gap_size": 4, "importance": "mandatory"},
        {"skill_name": "System Design", "gap_size": 6, "importance": "preferred"}
    ]
    
    tasks_data = generate_roadmap_from_gaps(mock_gaps)
    
    # 1. Deactivate old roadmaps
    old_roadmaps = db.query(Roadmap).filter(Roadmap.student_id == profile.id).all()
    for o in old_roadmaps:
        o.status = "archived"
    
    # 2. Create new roadmap
    new_roadmap = Roadmap(student_id=profile.id, role_id=profile.target_role_id, status="active")
    db.add(new_roadmap)
    db.commit()
    db.refresh(new_roadmap)
    
    # 3. Insert Tasks
    for t_data in tasks_data:
        task = RoadmapTask(
            roadmap_id=new_roadmap.id,
            title=t_data["title"],
            description=t_data["description"],
            task_type=t_data["task_type"],
            xp_reward=t_data["xp_reward"],
            order_index=t_data["order_index"],
            status="pending"
        )
        db.add(task)
    
    db.commit()
    return {"message": "Roadmap generated successfully", "roadmap_id": new_roadmap.id}

@router.get("/")
def get_active_roadmap(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    roadmap = db.query(Roadmap).filter(
        Roadmap.student_id == profile.id, 
        Roadmap.status == "active"
    ).first()
    
    if not roadmap:
        return {"has_roadmap": False}
        
    tasks = db.query(RoadmapTask).filter(RoadmapTask.roadmap_id == roadmap.id).order_by(RoadmapTask.order_index).all()
    
    return {
        "has_roadmap": True,
        "id": roadmap.id,
        "created_at": roadmap.created_at,
        "tasks": tasks
    }

@router.post("/tasks/{task_id}/complete")
def complete_task(task_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    task = db.query(RoadmapTask).filter(RoadmapTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    task.status = "done"
    
    # Reward XP
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    profile.total_xp += task.xp_reward
    
    db.commit()
    return {"message": "Task completed", "xp_earned": task.xp_reward, "total_xp": profile.total_xp}
