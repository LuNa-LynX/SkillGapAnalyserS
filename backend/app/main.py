
from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.database import engine, Base

# We create all tables in the database. In a production scenario, we'd use Alembic.
# We will do this after we define all models.
# Base.metadata.create_all(bind=engine)

from app.api.routes import auth, users, resume, goals, skills, roadmap, portfolio, assessments, chatbot, admin

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API for AI Skill Gap Analyzer and Placement Readiness Platform",
    version="1.0.0"
)

# Include Routers
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(users.router, prefix="/api/users", tags=["users"])
app.include_router(resume.router, prefix="/api/resume", tags=["resume"])
app.include_router(goals.router, prefix="/api/goals", tags=["goals"])
app.include_router(skills.router, prefix="/api/skills", tags=["skills"])
app.include_router(roadmap.router, prefix="/api/roadmap", tags=["roadmap"])
app.include_router(portfolio.router, prefix="/api/portfolio", tags=["portfolio"])
app.include_router(assessments.router, prefix="/api/assessments", tags=["assessments"])
app.include_router(chatbot.router, prefix="/api/chatbot", tags=["chatbot"])
app.include_router(admin.router, prefix="/api/admin", tags=["admin"])

# Set all CORS enabled origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for local dev
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the AI Skill Gap Analyzer API"}
