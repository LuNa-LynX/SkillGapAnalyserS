# AI Skill Gap Analyzer and Placement Readiness Platform

Welcome to your fully functional, locally runnable, production-style web application! 
This project serves as an end-to-end platform for college students to analyze their resumes, detect career goals, track learning roadmaps, and perform mock assessments—all graded by built-in Python logic modules.

## Architecture Highlights
- **Frontend**: React + Vite + Tailwind CSS (Fast, modern, completely responsive UI).
- **Backend**: FastAPI (High performance, automatic interactive API documentation).
- **Database**: SQLAlchemy SQLite/PostgreSQL (Currently configured to SQLite file for zero-config local running).
- **Authentication**: JWT based.

## 🚀 How to Run the Application Locally

You need two terminal windows open: one for the Backend, and one for the Frontend.

### Step 1: Run the Backend
Open a terminal and navigate to the backend folder:
```bash
cd d:\brain mirror\backend
```

Install the required Python dependencies:
*(We strongly recommend creating a virtual environment first: `python -m venv venv` and activating it)*
```bash
pip install -r requirements.txt
```

Initialize the database and seed it with mock roles and an admin user:
```bash
python -m app.db.seed
```

Start the FastAPI server:
```bash
uvicorn app.main:app --reload
```
The backend will now be running on `http://localhost:8000`. 
*Note: You can view the automatic interactive API docs at `http://localhost:8000/docs`.*

### Step 2: Run the Frontend
Open a second terminal and navigate to the frontend folder:
```bash
cd d:\brain mirror\frontend
```

Install the Node.js dependencies:
```bash
npm install
```

Start the Vite development server:
```bash
npm run dev
```
The frontend will now be running (usually on `http://localhost:5173`). 

---

### Step 3: Test the Application
1. Open the frontend link in your browser.
2. You will be greeted by the Login page. 
3. **Student View**: Click "Sign Up" to create a new student account (e.g., student@test.com) and explore the Onboarding, Dashboard, Resume Analyzer, Roadmap, Portfolio, and Chatbot!
4. **Admin View**: The seed script created an admin account for you. Login with:
   - **Email**: `admin@test.com`
   - **Password**: `admin123`
   Once logged in, you can see the "Admin Panel" link in the Navbar to view college-wide analytics.

Enjoy building your skills and getting placement ready!
