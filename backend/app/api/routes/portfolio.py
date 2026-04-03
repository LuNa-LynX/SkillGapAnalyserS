from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.api.dependencies import get_db, get_current_active_user
from app.models.user import User, StudentProfile
from app.models.resume import Project, Certificate
from pydantic import BaseModel
import random, os, shutil, uuid

router = APIRouter()

# Directory to store uploaded certificate files
UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "..", "uploads", "certificates")
os.makedirs(UPLOAD_DIR, exist_ok=True)

class ProjectCreate(BaseModel):
    title: str
    description: str
    tech_stack: str # comma separated
    
class CertCreate(BaseModel):
    title: str
    issuer: str

@router.post("/projects")
def add_project(data: ProjectCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    
    # Simple Rule-based algorithm to score project complexity
    desc_words = len(data.description.split())
    techs = data.tech_stack.split(",")
    
    complexity = 30
    if desc_words > 50: complexity += 20
    if len(techs) > 3: complexity += 30
    if "api" in data.description.lower() or "database" in data.description.lower(): complexity += 15
    if "react" in data.tech_stack.lower() or "python" in data.tech_stack.lower(): complexity += 5
    
    actual_score = min(complexity, 100)
    
    classification = "easy"
    if actual_score > 60: classification = "medium"
    if actual_score > 85: classification = "hard"

    analysis = {
        "score": actual_score,
        "classification": classification,
        "suggestions": "Consider adding user authentication or a database to make it a 'Hard' project." if classification == "easy" else "Great work! Ensure you document this thoroughly on Github."
    }

    project = Project(
        student_id=profile.id,
        title=data.title,
        description=data.description,
        tech_stack=techs,
        complexity_score=actual_score,
        relevance_score=random.randint(70,95) # mock role relevance
    )
    db.add(project)
    db.commit()
    
    return {"message": "Project added and analyzed", "analysis": analysis}

@router.post("/certificates")
def add_certificate(data: CertCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    
    # Mock NLP analysis to find relevance
    title_lower = data.title.lower()
    score = 50
    if "advanced" in title_lower or "professional" in title_lower: score += 30
    if "basics" in title_lower or "introduction" in title_lower: score -= 20
    if data.issuer.lower() in ["coursera", "udemy", "edx", "aws", "google"]: score += 20
    
    actual_score = min(max(int(score), 10), 100)
    relevance = "high" if actual_score > 75 else ("medium" if actual_score > 40 else "low")
    
    analysis = {
        "usefulness_score": actual_score,
        "classification": relevance,
        "suggestions": "Highly relevant to your target role!" if relevance == "high" else "Try taking more advanced level certifications rather than introductory ones."
    }
    
    cert = Certificate(
        student_id=profile.id,
        title=data.title,
        issuer=data.issuer,
        relevance_score=actual_score
    )
    db.add(cert)
    db.commit()
    
    return {"message": "Certificate added and analyzed", "analysis": analysis}

@router.get("/")
def get_portfolio(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    projects = db.query(Project).filter(Project.student_id == profile.id).all()
    certs = db.query(Certificate).filter(Certificate.student_id == profile.id).all()
    
    return {"projects": projects, "certificates": certs}


@router.post("/certificates/upload")
async def upload_certificate(
    title: str = Form(...),
    issuer: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Upload a certificate image or PDF and save it."""
    # Validate file type
    allowed_exts = {".jpg", ".jpeg", ".png", ".pdf", ".webp"}
    _, ext = os.path.splitext(file.filename.lower())
    if ext not in allowed_exts:
        raise HTTPException(status_code=400, detail="Only JPG, PNG, PDF, or WEBP files are allowed.")

    # Save file with a unique name
    unique_filename = f"{uuid.uuid4().hex}{ext}"
    save_path = os.path.join(UPLOAD_DIR, unique_filename)
    with open(save_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()

    # Score the certificate
    title_lower = title.lower()
    score = 50
    if "advanced" in title_lower or "professional" in title_lower: score += 30
    if "basics" in title_lower or "introduction" in title_lower: score -= 20
    if issuer.lower() in ["coursera", "udemy", "edx", "aws", "google", "ibm", "meta", "microsoft"]: score += 20
    actual_score = min(max(int(score), 10), 100)
    relevance = "high" if actual_score > 75 else ("medium" if actual_score > 40 else "low")

    analysis = {
        "usefulness_score": actual_score,
        "classification": relevance,
        "suggestions": "Highly relevant to your target role!" if relevance == "high" else "Try taking more advanced certifications."
    }

    cert = Certificate(
        student_id=profile.id,
        title=title,
        issuer=issuer,
        relevance_score=actual_score,
        file_path=f"/portfolio/certificates/file/{unique_filename}"
    )
    db.add(cert)
    db.commit()
    return {"message": "Certificate uploaded and analyzed", "analysis": analysis, "file_path": cert.file_path}


@router.get("/certificates/file/{filename}")
def serve_certificate(filename: str):
    """Serve an uploaded certificate file."""
    file_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(file_path)
