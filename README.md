# AI HR Copilot | Enterprise Candidate Screening & Automation Dashboard

AI HR Copilot is an enterprise-grade recruiting platform that orchestrates a multi-agent AI pipeline to automatically parse resumes, evaluate career relevance, match skill sets, compute calibrated ATS compatibility scores, and generate interview guides and professional PDF evaluation sheets.

---

## 🚀 Core Features

1. **Resume Uploader Agent (Up to 200 Resumes)**:
   - Batch upload up to 200 resumes (PDF, DOCX, TXT) at once.
   - High-performance parallel progress tracking and parsing.

2. **Calibrated Multi-Agent Pipeline**:
   - **Resume Parser Agent**: Extracts structural contact info, education, and career history.
   - **Career Analyzer Agent**: Evaluates project complexity and role trajectory. Penalizes non-matching or unrelated career profiles.
   - **Skill Matching Agent**: Computes the exact overlap and skill gaps against Job Descriptions.
   - **ATS Scoring Agent**: Scales compatibility scores dynamically based on technical match ratios (non-matching roles correctly receive low scores around 9-20%).
   - **Interview Generator Agent**: Tailors technical (hard/medium) and behavioral coding questions with answers.
   - **Hiring Recommendation Agent**: Formulates clear verdicts (Strong Hire, Hire, Maybe, Reject) with reasoning.

3. **Structured HR PDF Reports**:
   - One-click compile and download of candidate evaluations as high-fidelity binary PDF reports (powered by ReportLab).

4. **Agent Playground & Diagnostics**:
   - A real-time terminal sandbox console allowing you to run agent diagnostics, dry-run individual AI modules, and view real-time orchestrator execution logs.

---

## 🛠️ Architecture & Tech Stack

- **Backend**: FastAPI (Python 3.13), SQLAlchemy, Uvicorn, SQLite (local development database).
- **Frontend**: Next.js 16 (React 19, TypeScript), Tailwind CSS, Lucide Icons, Recharts.
- **PDF Generation**: ReportLab.
- **Document Parsing**: PyPDF2, python-docx.

---

## 💻 Local Setup & Execution

### 1. Prerequisite Checks
Make sure you have **Python 3.13+** and **Node.js 22+** installed on your system.

### 2. Backend Setup
1. Navigate to the project root directory and set up a Python virtual environment:
   ```powershell
   cd "AI HR Copilot"
   python -m venv backend/venv
   ```
2. Activate the virtual environment and install the required dependencies:
   ```powershell
   # Windows PowerShell
   backend\venv\Scripts\pip.exe install -r backend/requirements.txt
   ```
3. Start the FastAPI backend server:
   ```powershell
   backend\venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
   ```
   *The database will be automatically created and seeded with default projects and candidates on startup.*

### 3. Frontend Setup
1. Open a new terminal in the `frontend` folder:
   ```powershell
   cd "AI HR Copilot/frontend"
   ```
2. Install npm packages:
   ```powershell
   npm install
   ```
3. Start the Next.js development server:
   ```powershell
   npm run dev
   # (Or use npm.cmd run dev if PowerShell script execution is restricted)
   ```
4. Access the web dashboard in your browser at: **[http://localhost:3000](http://localhost:3000)**

---

## 🌐 Production Deployment Steps

### 1. Database Migration (SQLite ➔ PostgreSQL)
For cloud hosting (serverless or multi-instance), deploy a managed PostgreSQL database (e.g. on **Supabase** or **Neon**) and supply the connection string as `DATABASE_URL` in the backend environment variables. The SQLAlchemy backend will automatically run migrations and seed the schemas on startup.

### 2. Backend Deployment (Render / Fly.io)
- Host on **Render** (as a Python Web Service).
- **Build Command**: `pip install -r backend/requirements.txt`
- **Start Command**: `python -m uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT`
- Configure environment variables: `DATABASE_URL`, `SECRET_KEY`, and LLM API keys.

### 3. Frontend Deployment (Vercel)
- Deploy the `frontend/` directory on **Vercel**.
- Configure environment variable: `NEXT_PUBLIC_API_URL` pointing to your deployed backend URL.
