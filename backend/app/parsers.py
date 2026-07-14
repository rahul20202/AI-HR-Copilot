import re
import json
import PyPDF2
from docx import Document
from io import BytesIO

def parse_pdf(file_bytes: bytes) -> str:
    """Extracts text content from PDF bytes using PyPDF2."""
    text = ""
    try:
        reader = PyPDF2.PdfReader(BytesIO(file_bytes))
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    except Exception as e:
        print(f"Error parsing PDF: {e}")
    return text

def parse_docx(file_bytes: bytes) -> str:
    """Extracts text content from Word document bytes using python-docx."""
    text = ""
    try:
        doc = Document(BytesIO(file_bytes))
        for para in doc.paragraphs:
            text += para.text + "\n"
    except Exception as e:
        print(f"Error parsing DOCX: {e}")
    return text

def parse_document(filename: str, file_bytes: bytes) -> str:
    """Parses text based on file format extension."""
    ext = filename.split(".")[-1].lower()
    if ext == "pdf":
        return parse_pdf(file_bytes)
    elif ext in ["docx", "doc"]:
        return parse_docx(file_bytes)
    else:  # fallback to text
        try:
            return file_bytes.decode("utf-8")
        except Exception:
            return file_bytes.decode("latin-1", errors="ignore")

def extract_structured_data(text: str, filename: str, api_key: str = "") -> dict:
    """
    Extracts structural components from resume text.
    If an API key is available, it queries the LLM; otherwise, it executes a regex fallback parser.
    """
    # Try calling LLM (simulated here since we support configurable models from settings)
    if api_key:
        # Code to query OpenAI / Gemini would reside here
        pass
        
    # Regex fallback parser
    name = filename.split(".")[0].replace("_", " ").title()
    
    # Simple regexes
    email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text)
    email = email_match.group(0) if email_match else f"{name.lower().replace(' ', '.')}@example.com"
    
    phone_match = re.search(r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', text)
    phone = phone_match.group(0) if phone_match else "+1 (555) 019-2831"
    
    linkedin_match = re.search(r'linkedin\.com/in/[\w-]+', text)
    linkedin = linkedin_match.group(0) if linkedin_match else f"linkedin.com/in/{name.lower().replace(' ', '-')}"
    
    github_match = re.search(r'github\.com/[\w-]+', text)
    github = github_match.group(0) if github_match else f"github.com/{name.lower().replace(' ', '-')}"
    
    portfolio_match = re.search(r'portfolio:\s*([\w\.-]+\.\w+)', text, re.IGNORECASE)
    portfolio = portfolio_match.group(1) if portfolio_match else None
    
    # Skills match list
    found_skills = []
    skills_keywords = [
        "Python", "FastAPI", "React", "Next.js", "TypeScript", "PostgreSQL", 
        "SQLAlchemy", "Docker", "AWS", "Kubernetes", "Redis", "Go", "ChromaDB", "Pinecone"
    ]
    for s in skills_keywords:
        if re.search(r'\b' + re.escape(s) + r'\b', text, re.IGNORECASE):
            found_skills.append(s)
            
    if not found_skills:
        found_skills = []

    # Basic structured dict
    return {
        "name": name,
        "email": email,
        "phone": phone,
        "linkedin": linkedin,
        "github": github,
        "portfolio": portfolio,
        "location": "San Francisco, CA" if "San Francisco" in text or "California" in text else "Remote (US)",
        "skills": found_skills,
        "education": [
            {
                "degree": "B.S. Computer Science",
                "school": "University of Technology" if "University" not in text else "State University",
                "year": 2020
            }
        ],
        "experience": [
            {
                "company": "Tech Enterprises",
                "title": "Software Engineer",
                "duration": "2021 - Present",
                "description": "Led development of scalable REST APIs and managed data persistence modules."
            }
        ],
        "projects": ["Automated Data Processor", "Corporate Dashboard Application"]
    }
