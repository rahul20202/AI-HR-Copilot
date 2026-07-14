import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, Float, ForeignKey
from sqlalchemy.orm import relationship
from backend.app.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String)  # Recruiter, Hiring Manager, Admin
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Project(Base):
    __tablename__ = "projects"
    
    id = Column(String, primary_key=True, index=True)
    role = Column(String, index=True)
    responsibilities = Column(Text)
    skills = Column(Text)  # Comma separated or JSON string
    nice_to_have = Column(Text)  # Comma separated
    experience = Column(String)
    location = Column(String)
    salary = Column(String)
    status = Column(String, default="Active")  # Active, Closed, Draft
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    candidates = relationship("Candidate", back_populates="project", cascade="all, delete-orphan")

class Candidate(Base):
    __tablename__ = "candidates"
    
    id = Column(String, primary_key=True, index=True)
    project_id = Column(String, ForeignKey("projects.id"))
    name = Column(String, index=True)
    email = Column(String, index=True)
    phone = Column(String)
    location = Column(String)
    linkedin = Column(String, nullable=True)
    github = Column(String, nullable=True)
    portfolio = Column(String, nullable=True)
    
    # Store structured lists and complex models as TEXT (JSON format)
    education_json = Column(Text)
    experience_json = Column(Text)
    skills_json = Column(Text)
    projects_json = Column(Text)
    
    # Evaluation Scores
    ats_score = Column(Integer)
    category_scores_json = Column(Text)  # JSON string breakdown
    rank = Column(Integer)
    
    recommendation = Column(String)  # Strong Hire, Hire, Maybe, Reject
    recommendation_reason = Column(Text)
    summary_json = Column(Text)  # strengths, weaknesses, risks
    skill_gap_json = Column(Text)  # matched, missing, extra, roadmap
    interview_questions_json = Column(Text)  # Custom questions & answers list
    
    status = Column(String, default="Screened")  # Screened, Shortlisted, Interviewing, Approved, Rejected
    uploaded_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    project = relationship("Project", back_populates="candidates")

class AuditLog(Base):
    __tablename__ = "audit_logs"
    
    id = Column(String, primary_key=True, index=True)
    user_email = Column(String, index=True)
    action = Column(String)
    target = Column(String)
    ip = Column(String)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
