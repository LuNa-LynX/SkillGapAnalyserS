from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.api.dependencies import get_db, get_current_active_user
from app.models.user import User, StudentProfile, JobRole
from app.models.gamification import ChatbotHistory
from app.services.ai_chatbot import get_bot_response
from pydantic import BaseModel

router = APIRouter()

class ChatMessage(BaseModel):
    message: str

@router.post("/")
def chat_with_bot(
    data: ChatMessage,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    
    # Build User Context
    role_title = "Unknown"
    if profile.target_role_id:
        role = db.query(JobRole).filter(JobRole.id == profile.target_role_id).first()
        if role: role_title = role.title
        
    context = {
        "target_role": role_title,
        "total_xp": profile.total_xp,
    }
    
    # 1. Save User Message
    user_msg = ChatbotHistory(student_id=profile.id, message=data.message, is_bot=False)
    db.add(user_msg)
    
    # 2. Generate Bot Response
    bot_reply_text = get_bot_response(data.message, context)
    
    # 3. Save Bot Response
    bot_msg = ChatbotHistory(student_id=profile.id, message=bot_reply_text, is_bot=True)
    db.add(bot_msg)
    db.commit()
    
    return {"reply": bot_reply_text}

@router.get("/history")
def get_chat_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    history = db.query(ChatbotHistory).filter(ChatbotHistory.student_id == profile.id).order_by(ChatbotHistory.timestamp).all()
    return history
