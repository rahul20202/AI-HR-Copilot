import os
import uuid
import datetime
import json
from typing import List
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Response, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from backend.app.config import settings
from backend.app.database import engine, Base, get_db
from backend.app import models, auth, parsers, agents, reports

# Initialize SQLite database schemas
Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.PROJECT_NAME, version="1.0.0")

# Setup CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify frontend domain e.g. localhost:3000
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_db_seed():
    """Seeds default recruiter profile and projects if empty."""
    db = next(get_db())
    try:
        # Check users
        if not db.query(models.User).first():
            hashed_pwd = auth.get_password_hash("password")
            recruiter = models.User(
                id="u-1",
                name="Sarah Recruiter",
                email="recruiter@copilot.hr",
                role="Recruiter",
                hashed_password=hashed_pwd
            )
            hiring_mgr = models.User(
                id="u-2",
                name="Michael Manager",
                email="manager@copilot.hr",
                role="Hiring Manager",
                hashed_password=hashed_pwd
            )
            admin_user = models.User(
                id="u-3",
                name="System Admin",
                email="admin@copilot.hr",
                role="Admin",
                hashed_password=hashed_pwd
            )
            db.add_all([recruiter, hiring_mgr, admin_user])
            
        # Check projects
        if not db.query(models.Project).first():
            proj1 = models.Project(
                id="proj-1",
                role="Senior Python Developer",
                responsibilities="Build high-throughput APIs, manage backend service mesh, optimize PostgreSQL queries, and implement vector retrieval databases for machine learning pipelines.",
                skills="Python, FastAPI, PostgreSQL, Docker, AWS, SQLAlchemy",
                nice_to_have="Redis, Kubernetes, ChromaDB",
                experience="5+ Years",
                location="San Francisco, CA (Hybrid)",
                salary="$140,000 - $175,000",
                status="Active"
            )
            proj2 = models.Project(
                id="proj-2",
                role="AI Lead Architect",
                responsibilities="Lead the development of custom LLM routing agents, build semantic RAG indexing workflows, and manage vector indexing platforms.",
                skills="Python, PyTorch, LangGraph, ChromaDB, Pinecone, OpenAI API",
                nice_to_have="Rust, FastAPI",
                experience="8+ Years",
                location="Remote (US)",
                salary="$190,000 - $240,000",
                status="Active"
            )
            proj3 = models.Project(
                id="proj-3",
                role="Frontend Engineer (React)",
                responsibilities="Build highly interactive web portals, manage state synchronization, configure tailwind templates, and optimize initial loads.",
                skills="React, Next.js, TypeScript, Tailwind CSS, Framer Motion",
                nice_to_have="GraphQL, Jest",
                experience="3+ Years",
                location="New York, NY",
                salary="$120,000 - $145,000",
                status="Draft"
            )
            db.add_all([proj1, proj2, proj3])
            
        # Check candidates
        if not db.query(models.Candidate).first():
            cand1 = models.Candidate(
                id="cand-1",
                project_id="proj-1",
                name="Alex Rivera",
                email="alex.rivera@github.io",
                phone="+1 (415) 399-2811",
                location="Oakland, CA",
                linkedin="linkedin.com/in/alex-rivera-dev",
                github="github.com/arivera-codes",
                portfolio="arivera.codes",
                education_json=json.dumps([{"degree": "B.S. Computer Science", "school": "UC Berkeley", "year": 2019}]),
                experience_json=json.dumps([
                    {"company": "Vercel", "title": "Senior Software Engineer", "duration": "2022 - Present", "description": "Maintained framework infrastructure, optimized asset compilation pipelines, and designed resilient API server deployments."},
                    {"company": "Twilio", "title": "Software Engineer", "duration": "2019 - 2022", "description": "Built telemetry trackers, restructured notification delivery routes, and maintained high availability cluster connections."}
                ]),
                skills_json=json.dumps(["Python", "FastAPI", "PostgreSQL", "Docker", "AWS", "SQLAlchemy", "Redis", "Kubernetes", "Next.js"]),
                projects_json=json.dumps(["FastAPI Edge Kit", "Docker DB Replicator"]),
                ats_score=94,
                category_scores_json=json.dumps({"keywordMatch": 96, "skillMatch": 95, "experienceMatch": 92, "educationMatch": 90}),
                rank=1,
                recommendation="Strong Hire",
                recommendation_reason="Alex possesses exceptional technical capabilities. Having worked at Vercel and Twilio, he understands scale. His Python and FastAPI skills match our project requirements perfectly. Excellent match in location and core competencies.",
                summary_json=json.dumps({
                    "oneLine": "Exceptional backend developer with Vercel and UC Berkeley credentials.",
                    "executive": "Alex Rivera is a highly competent software engineer with over 7 years of active programming. He has worked at world-class technology providers where he architected and optimized highly-distributed backends. He communicates cleanly and displays solid systems-thinking.",
                    "strengths": ["Extensive experience with FastAPI, Docker, and AWS", "Proven track record scaling backends in high-pressure environments", "Clear structural communication style"],
                    "weaknesses": ["Expected compensation is at the top of the project's salary range", "Minimal experience with raw database query optimization on Oracle/MSSQL"],
                    "risks": ["Highly sought-after developer; likely to receive counter-offers"]
                }),
                skill_gap_json=json.dumps({
                    "matched": ["Python", "FastAPI", "PostgreSQL", "Docker", "AWS", "SQLAlchemy", "Redis", "Kubernetes"],
                    "missing": [],
                    "extra": ["Next.js", "TypeScript", "Twilio API"],
                    "roadmap": ["No major skill gaps identified. Recruiter recommends expediting to technical screen."]
                }),
                interview_questions_json=json.dumps([
                    {"q": "In your project 'FastAPI Edge Kit', how did you solve connection pool limits in edge deployments?", "type": "Technical", "level": "Hard", "answer": "We implemented custom pool configurations, integrated a lightweight PgBouncer layer, and utilized short-lived connection pools that closed immediately after processing."},
                    {"q": "Describe a time you had to optimize a slow database query. What was your process?", "type": "Technical", "level": "Medium", "answer": "I analyzed the execution plan using EXPLAIN ANALYZE, noted the sequential scan, added a composite index on foreign keys, and normalized the join structure, reducing the query latency by 85%"},
                    {"q": "How do you manage disagreements with senior engineers about system design?", "type": "Behavioral", "level": "Medium", "answer": "I align on goals first. I draft simple comparative prototypes, measure actual request latencies, and let empirical performance metrics guide our team decision."}
                ]),
                status="Shortlisted"
            )
            cand2 = models.Candidate(
                id="cand-2",
                project_id="proj-1",
                name="Elena Rostova",
                email="elena.r@yandex.com",
                phone="+44 (20) 7946-0192",
                location="London, UK (Willing to Relocate)",
                linkedin="linkedin.com/in/elena-rostova",
                github="github.com/elena-rostova",
                portfolio=None,
                education_json=json.dumps([{"degree": "M.S. Software Engineering", "school": "Imperial College London", "year": 2020}]),
                experience_json=json.dumps([
                    {"company": "Monzo Bank", "title": "Backend Engineer", "duration": "2020 - Present", "description": "Created financial transaction handlers, optimized database query cycles, and implemented automated load-testing systems."}
                ]),
                skills_json=json.dumps(["Python", "PostgreSQL", "Docker", "SQLAlchemy", "Go", "gRPC", "Kubernetes"]),
                projects_json=json.dumps(["LedgerCore Engine", "Micro-Route Proxy"]),
                ats_score=82,
                category_scores_json=json.dumps({"keywordMatch": 80, "skillMatch": 85, "experienceMatch": 80, "educationMatch": 95}),
                rank=2,
                recommendation="Hire",
                recommendation_reason="Elena displays a very structured approach to code and has good experience in financial backend security from Monzo. She matches the majority of our Python, PostgreSQL, and Docker guidelines, though she lacks direct FastAPI experience.",
                summary_json=json.dumps({
                    "oneLine": "Competent backend developer with strong fintech and Imperial College training.",
                    "executive": "Elena is a meticulous software engineer with 6 years of experience, mostly in high-security banking backends. She works primarily in Python and Go, building robust APIs that follow microservices principles.",
                    "strengths": ["Highly detail-oriented, with banking-grade code compliance", "Strong understanding of microservices, gRPC, and Go", "Imperial College London honors degree"],
                    "weaknesses": ["No prior experience with FastAPI (primarily uses Flask and custom Go routers)", "Requires relocation sponsorship"],
                    "risks": ["Visa processing time might delay immediate onboarding"]
                }),
                skill_gap_json=json.dumps({
                    "matched": ["Python", "PostgreSQL", "Docker", "SQLAlchemy"],
                    "missing": ["FastAPI", "AWS"],
                    "extra": ["Go", "gRPC", "Monzo Banking APIs"],
                    "roadmap": [
                        "Review FastAPI router routing model and dependency injection systems",
                        "Complete introductory course on AWS ECS/EKS deployment pipelines"
                    ]
                }),
                interview_questions_json=json.dumps([
                    {"q": "What architectural patterns did you use at Monzo to ensure transactional consistency?", "type": "Technical", "level": "Hard", "answer": "We relied on the Saga pattern for distributed transactions, combined with event sourcing, and made sure all endpoint actions were fully idempotent."},
                    {"q": "How would you design a mock replacement for our database in test suites?", "type": "Technical", "level": "Medium", "answer": "I would use a repository interface design, allowing us to swap the real SQLAlchemy session with an in-memory SQLite implementation or mock collection templates."}
                ]),
                status="Screened"
            )
            cand3 = models.Candidate(
                id="cand-3",
                project_id="proj-1",
                name="Devon Marcus",
                email="devon.marcus@outlook.com",
                phone="+1 (312) 448-9023",
                location="Chicago, IL",
                linkedin=None,
                github=None,
                portfolio=None,
                education_json=json.dumps([{"degree": "B.A. Information Systems", "school": "DePaul University", "year": 2018}]),
                experience_json=json.dumps([
                    {"company": "Capital One", "title": "Systems Analyst", "duration": "2018 - 2021", "description": "Configured local database systems, created automated data processing scripts, and generated weekly reports."}
                ]),
                skills_json=json.dumps(["Python", "SQL", "HTML", "CSS", "Javascript"]),
                projects_json=json.dumps(["Data Cleaner tool", "Capital One internal reports generator"]),
                ats_score=58,
                category_scores_json=json.dumps({"keywordMatch": 55, "skillMatch": 48, "experienceMatch": 60, "educationMatch": 65}),
                rank=3,
                recommendation="Reject",
                recommendation_reason="Devon's background is mostly as a systems analyst. He lacks experience building production backend architectures, using APIs like FastAPI, or managing container engines (Docker) and cloud setups (AWS).",
                summary_json=json.dumps({
                    "oneLine": "Systems analyst with baseline python knowledge but lacks software engineering depth.",
                    "executive": "Devon has focused on reports automation and systems auditing. He does not show experience designing distributed systems, scaling services, or running enterprise cloud clusters.",
                    "strengths": ["Familiar with standard SQL and database reports", "Understands compliance and security audits"],
                    "weaknesses": ["Missing crucial framework skills: FastAPI, Docker, Kubernetes, AWS", "No experience in high-throughput backend design"],
                    "risks": ["Requires significant mentoring and training to catch up to a Senior developer role"]
                }),
                skill_gap_json=json.dumps({
                    "matched": ["Python"],
                    "missing": ["FastAPI", "PostgreSQL", "Docker", "AWS", "SQLAlchemy"],
                    "extra": ["HTML", "CSS", "Javascript"],
                    "roadmap": [
                        "Learn core software architecture principles and API frameworks (FastAPI/Django)",
                        "Build projects utilizing Docker container setups",
                        "Deploy APIs to cloud platforms like AWS or Render"
                    ]
                }),
                interview_questions_json=json.dumps([]),
                status="Screened"
            )
            db.add_all([cand1, cand2, cand3])
            
        db.commit()
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": settings.PROJECT_NAME, "time": str(datetime.datetime.utcnow())}

# AUTH ENDPOINTS
@app.post("/api/auth/login")
def login(login_data: dict, db: Session = Depends(get_db)):
    email = login_data.get("email")
    role = login_data.get("role")
    
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")
        
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user:
        # Create a user on the fly for development ease
        user = models.User(
            id=f"u-{uuid.uuid4().hex[:8]}",
            name=email.split("@")[0].title(),
            email=email,
            role=role or "Recruiter",
            hashed_password=auth.get_password_hash("password")
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        
    token = auth.create_access_token(subject=user.id)
    return {
        "access_token": token,
        "token_type": "bearer",
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role
    }

# PROJECT ENDPOINTS
@app.get("/api/projects", response_model=List[dict])
def list_projects(db: Session = Depends(get_db)):
    projects = db.query(models.Project).all()
    results = []
    for p in projects:
        # Count candidates
        c_count = db.query(models.Candidate).filter(models.Candidate.project_id == p.id).count()
        results.append({
            "id": p.id,
            "role": p.role,
            "responsibilities": p.responsibilities,
            "skills": [s.strip() for s in p.skills.split(",") if s.strip()],
            "niceToHave": [s.strip() for s in p.nice_to_have.split(",") if s.strip()] if p.nice_to_have else [],
            "experience": p.experience,
            "location": p.location,
            "salary": p.salary,
            "status": p.status,
            "createdAt": p.created_at.strftime("%Y-%m-%d"),
            "candidatesCount": c_count
        })
    return results

@app.post("/api/projects")
def create_project(proj_info: dict, db: Session = Depends(get_db)):
    pid = proj_info.get("id", f"proj-{uuid.uuid4().hex[:8]}")
    
    # Check if exists
    existing = db.query(models.Project).filter(models.Project.id == pid).first()
    if existing:
        return {"status": "ok", "message": "Project already synchronized"}

    project = models.Project(
        id=pid,
        role=proj_info.get("role"),
        responsibilities=proj_info.get("responsibilities"),
        skills=",".join(proj_info.get("skills", ["Python", "FastAPI"])),
        nice_to_have=",".join(proj_info.get("niceToHave", ["Docker", "AWS"])),
        experience=proj_info.get("experience", "5+ Years"),
        location=proj_info.get("location", "San Francisco, CA"),
        salary=proj_info.get("salary", "$130k - $160k"),
        status=proj_info.get("status", "Active")
    )
    db.add(project)
    db.commit()
    
    # Audit log
    audit = models.AuditLog(
        id=uuid.uuid4().hex,
        user_email="system@copilot.hr",
        action=f"Created project: {project.role}",
        target=project.id,
        ip="127.0.0.1"
    )
    db.add(audit)
    db.commit()
    
    return {"status": "success", "id": project.id}

# CANDIDATES BULK UPLOAD & PARSE PIPELINE
@app.post("/api/projects/{project_id}/upload")
async def upload_resumes(project_id: str, files: List[UploadFile] = File(...), db: Session = Depends(get_db)):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Hiring Project not found")
        
    req_skills = [s.strip().lower() for s in project.skills.split(",") if s.strip()]
    project_reqs = {"skills": req_skills}
    
    new_candidates = []
    
    for f in files:
        contents = await f.read()
        raw_text = parsers.parse_document(f.filename, contents)
        
        # Execute the AI multi-agent recruiting workflow
        evaluation = agents.execute_agent_pipeline(f.filename, raw_text, project_reqs)
        
        # Format candidate structure for model db
        cand_id = f"cand-{uuid.uuid4().hex[:8]}"
        candidate = models.Candidate(
            id=cand_id,
            project_id=project_id,
            name=evaluation["name"],
            email=evaluation["email"],
            phone=evaluation["phone"],
            location=evaluation["location"],
            linkedin=evaluation["linkedin"],
            github=evaluation["github"],
            portfolio=evaluation["portfolio"],
            education_json=json.dumps(evaluation["education"]),
            experience_json=json.dumps(evaluation["experience"]),
            skills_json=json.dumps(evaluation["skills"]),
            projects_json=json.dumps(evaluation["projects"]),
            ats_score=evaluation["ats_score"],
            category_scores_json=json.dumps(evaluation["category_scores"]),
            rank=99,  # Placeholder, computed on-the-fly or updated later
            recommendation=evaluation["recommendation"],
            recommendation_reason=evaluation["recommendation_reason"],
            summary_json=json.dumps(evaluation["summary"]),
            skill_gap_json=json.dumps(evaluation["skill_gap"]),
            interview_questions_json=json.dumps(evaluation["interview_questions"]),
            status="Screened"
        )
        
        db.add(candidate)
        new_candidates.append(candidate)
        
        # Log Audit
        audit = models.AuditLog(
            id=uuid.uuid4().hex,
            user_email="recruiter@copilot.hr",
            action=f"Uploaded and parsed candidate: {evaluation['name']}",
            target=cand_id,
            ip="127.0.0.1"
        )
        db.add(audit)
        
    db.commit()
    
    # Format return list
    results = []
    for c in new_candidates:
        results.append({
            "id": c.id,
            "projectId": c.project_id,
            "name": c.name,
            "email": c.email,
            "phone": c.phone,
            "location": c.location,
            "linkedin": c.linkedin,
            "github": c.github,
            "portfolio": c.portfolio,
            "education": json.loads(c.education_json),
            "experience": json.loads(c.experience_json),
            "skills": json.loads(c.skills_json),
            "projects": json.loads(c.projects_json),
            "atsScore": c.ats_score,
            "categoryScores": json.loads(c.category_scores_json),
            "rank": c.rank,
            "recommendation": c.recommendation,
            "recommendationReason": c.recommendation_reason,
            "summary": json.loads(c.summary_json),
            "skillGap": json.loads(c.skill_gap_json),
            "interviewQuestions": json.loads(c.interview_questions_json),
            "status": c.status,
            "uploadedAt": c.uploaded_at.strftime("%Y-%m-%d %H:%M")
        })
    return results

@app.put("/api/candidates/{candidate_id}/status")
def update_candidate_status(candidate_id: str, status_data: dict, db: Session = Depends(get_db)):
    cand = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not cand:
        raise HTTPException(status_code=404, detail="Candidate not found")
        
    cand.status = status_data.get("status", cand.status)
    db.commit()
    
    # Log Audit
    audit = models.AuditLog(
        id=uuid.uuid4().hex,
        user_email="recruiter@copilot.hr",
        action=f"Changed status of candidate {cand.name} to {cand.status}",
        target=cand.id,
        ip="127.0.0.1"
    )
    db.add(audit)
    db.commit()
    
    return {"status": "success"}

# REPORTS COMPILER DOWNLOADS
@app.get("/api/candidates/{candidate_id}/reports/pdf")
def download_candidate_pdf(candidate_id: str, db: Session = Depends(get_db)):
    c = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Candidate not found")
        
    c_data = {
        "name": c.name,
        "email": c.email,
        "phone": c.phone,
        "location": c.location,
        "ats_score": c.ats_score,
        "recommendation": c.recommendation,
        "recommendation_reason": c.recommendation_reason,
        "skills": json.loads(c.skills_json),
        "interview_questions": json.loads(c.interview_questions_json)
    }
    
    pdf_bytes = reports.generate_pdf_report(c_data)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={c.name.replace(' ', '_')}_Evaluation.pdf"}
    )
