from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from jose import jwt, JWTError

from app.api.dependencies import get_db
from app.core import security
from app.core.config import settings
from app.models.user import User, StudentProfile
from app.schemas.user import Token, UserCreate, User as UserSchema
from app.services.email_service import send_password_reset_email

ROUTER_RESET_SUBJECT = "password-reset"

router = APIRouter()

@router.post("/login", response_model=Token)
def login_access_token(db: Session = Depends(get_db), form_data: OAuth2PasswordRequestForm = Depends()):
    """
    OAuth2 compatible token login, get an access token for future requests
    """
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    elif not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = security.create_access_token(
        data={"sub": str(user.id), "role": user.role.value if hasattr(user.role, "value") else user.role},
        expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/signup", response_model=UserSchema)
def create_user(user_in: UserCreate, db: Session = Depends(get_db)):
    """
    Create new student user.
    """
    user = db.query(User).filter(User.email == user_in.email).first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this email already exists in the system.",
        )
    
    user_obj = User(
        email=user_in.email,
        hashed_password=security.get_password_hash(user_in.password),
        role="student",
        is_active=True,
    )
    db.add(user_obj)
    db.commit()
    db.refresh(user_obj)
    
    # Instantiate Empty Profile
    profile = StudentProfile(user_id=user_obj.id, full_name="New Student")
    db.add(profile)
    db.commit()
    
    return user_obj


# ── Request bodies ───────────────────────────────────────────────────────────
class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str


# ── Forgot Password ───────────────────────────────────────────────────────────
@router.post("/forgot-password")
def forgot_password(body: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """
    If the email exists, send a password-reset link. We always return 200
    to avoid leaking whether an email is registered.
    """
    user = db.query(User).filter(User.email == body.email).first()
    if user:
        # Create a short-lived JWT as the reset token (15 min)
        token = security.create_access_token(
            data={"sub": str(user.id), "purpose": ROUTER_RESET_SUBJECT},
            expires_delta=timedelta(minutes=15)
        )
        sent = send_password_reset_email(user.email, token)
        if not sent:
            raise HTTPException(
                status_code=500,
                detail="Could not send email. Check SMTP_PASSWORD in backend .env file."
            )
    return {"message": "If that email is registered, a reset link has been sent."}


# ── Reset Password ─────────────────────────────────────────────────────────────
@router.post("/reset-password")
def reset_password(body: ResetPasswordRequest, db: Session = Depends(get_db)):
    """
    Validates the token and sets a new hashed password.
    """
    credentials_error = HTTPException(
        status_code=400, detail="Invalid or expired reset link. Please request a new one."
    )
    try:
        payload = jwt.decode(body.token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str = payload.get("sub")
        purpose: str = payload.get("purpose")
        if user_id is None or purpose != ROUTER_RESET_SUBJECT:
            raise credentials_error
    except JWTError:
        raise credentials_error

    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise credentials_error

    if len(body.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

    user.hashed_password = security.get_password_hash(body.new_password)
    db.commit()
    return {"message": "Password updated successfully. You can now log in."}
