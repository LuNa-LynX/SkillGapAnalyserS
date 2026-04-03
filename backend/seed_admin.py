"""
Script to create the default admin user.
Run with: python seed_admin.py
"""
import sys
import os

# Ensure backend package can be imported
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.db.database import SessionLocal
from app.models.user import User, UserRole, StudentProfile
from app.core.security import get_password_hash
# Load all models to avoid clsregistry KeyError
import app.main 

def seed_admin():
    print("⏳ Seeding admin user...")
    db = SessionLocal()
    
    admin_email = "admin@aiprep.com"
    
    # Check if admin already exists
    existing_admin = db.query(User).filter(User.email == admin_email).first()
    if existing_admin:
        print(f"✅ Admin user {admin_email} already exists.")
        db.close()
        return

    # Create admin user
    hashed_pw = get_password_hash("admin123")
    admin_user = User(
        email=admin_email,
        hashed_password=hashed_pw,
        role=UserRole.admin,
        is_active=True
    )
    db.add(admin_user)
    db.commit()
    db.refresh(admin_user)
    
    # Needs a placeholder profile so our schemas don't break if they expect an ID mapping
    # Just in case some general APIs look for it, even though they shouldn't usually logic for admins.
    profile = StudentProfile(
        user_id=admin_user.id,
        full_name="System Administrator"
    )
    db.add(profile)
    db.commit()
    print(f"🚀 Admin created successfully! Login with {admin_email} / admin123")
    db.close()

if __name__ == "__main__":
    seed_admin()
