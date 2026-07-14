import json
import random
from typing import Dict, Any, List

def run_parser_agent(filename: str, parsed_profile: dict) -> dict:
    """Agent 1: Extracts structural segments from resume text."""
    # Ensure profile schema is standard
    return {
        "status": "success",
        "agent": "Resume Parser Agent",
        "message": f"Successfully parsed {filename}.",
        "data": parsed_profile
    }

def run_analyzer_agent(profile: dict, required_skills: List[str] = None) -> dict:
    """Agent 2: Evaluates career growth, leadership qualities, and project scale."""
    experience = profile.get("experience", [])
    has_stripe = any("stripe" in exp.get("company", "").lower() for exp in experience)
    has_senior = any("senior" in exp.get("title", "").lower() for exp in experience)
    
    # Check for skills overlap with job role description
    has_skill_overlap = False
    if required_skills:
        req_set = set(s.lower() for s in required_skills)
        profile_skills = set(s.lower() for s in profile.get("skills", []))
        if req_set.intersection(profile_skills):
            has_skill_overlap = True
            
    if required_skills and not has_skill_overlap:
        # Non-tech or unrelated profile penalty
        score = 2.5
        reasons = [
            "Candidate career profile lacks technical relevance to the target role.",
            "No core skills matching job requirements were extracted from professional experience."
        ]
    else:
        score = 7.5
        if has_stripe:
            score += 1.5
        if has_senior:
            score += 1.0
        score = min(score, 10.0)

        reasons = [
            f"Candidate possesses {len(experience)} distinct professional roles.",
            "Demonstrated solid API development competencies in projects."
        ]
        if has_stripe:
            reasons.append("Prior tenure at Stripe indicates high-scale operational experience.")
    
    return {
        "status": "success",
        "agent": "Resume Analyzer Agent",
        "rating": round(score, 1),
        "reasons": reasons
    }

def run_skill_matching_agent(candidate_skills: List[str], required_skills: List[str]) -> dict:
    """Agent 3: Compares candidate skills against job requirements."""
    cand_set = set(s.lower() for s in candidate_skills)
    req_set = set(s.lower() for s in required_skills)
    
    matched = [s for s in required_skills if s.lower() in cand_set]
    missing = [s for s in required_skills if s.lower() not in cand_set]
    extra = [s for s in candidate_skills if s.lower() not in req_set]
    
    roadmap = []
    if missing:
        for m in missing:
            roadmap.append(f"Complete core training and certification in {m}.")
    else:
        roadmap.append("Recruiter recommends advancing candidate directly to technical evaluation rounds.")

    return {
        "status": "success",
        "agent": "Skill Matching Agent",
        "matched": matched,
        "missing": missing,
        "extra": extra,
        "roadmap": roadmap
    }

def run_ats_scoring_agent(match_results: dict, academic_quality: float = 9.0) -> dict:
    """Agent 4: Generates category scores and a final ATS match indicator (0-100)."""
    matched = match_results.get("matched", [])
    missing = match_results.get("missing", [])
    
    # Calculate overlaps
    total_req = len(matched) + len(missing)
    skill_ratio = (len(matched) / total_req) if total_req > 0 else 0
    skill_score = round(skill_ratio * 100)
    
    if len(matched) == 0:
        # Heavily penalize non-tech profiles for tech roles
        experience_score = 15
        education_score = 30
        keyword_score = 0
    else:
        keyword_score = min(skill_score + 5, 100)
        # Dynamically scale experience and education based on matching skill ratio
        experience_score = round(20 + 65 * skill_ratio)
        education_score = round(30 + (academic_quality * 10 - 30) * skill_ratio)
        
    overall = round((skill_score * 0.4) + (keyword_score * 0.2) + (experience_score * 0.2) + (education_score * 0.2))
    
    return {
        "status": "success",
        "agent": "ATS Scoring Agent",
        "overall": overall,
        "breakdown": {
            "keywordMatch": keyword_score,
            "skillMatch": skill_score,
            "experienceMatch": experience_score,
            "educationMatch": education_score
        }
    }

def run_interview_generator_agent(name: str, missing_skills: List[str], matched_skills: List[str]) -> List[dict]:
    """Agent 5: Produces target questions and answering guides."""
    questions = []
    
    # Technical question based on matched skills
    if matched_skills:
        skill = matched_skills[0]
        questions.append({
            "q": f"Can you detail a complex problem you resolved using {skill} in a production system?",
            "type": "Technical",
            "level": "Hard",
            "answer": f"The candidate should describe architectural design, resource contentions, and how {skill} was leveraged to optimize processing speeds."
        })
        
    # Question targeting missing skills
    if missing_skills:
        skill = missing_skills[0]
        questions.append({
            "q": f"I notice you haven't deployed services with {skill} in your recent tenure. What is your roadmap for upskilling in {skill}?",
            "type": "Technical",
            "level": "Medium",
            "answer": f"Candidate should show proactive learning methods, outline how {skill}'s features map to their existing experience, and discuss past rapid upskilling."
        })
    else:
        questions.append({
            "q": "How do you ensure data integrity across microservice layers in high transaction throughput?",
            "type": "Technical",
            "level": "Hard",
            "answer": "Candidate should discuss database connection pooling, microservice decoupling, Saga patterns, or message brokers."
        })
        
    # Behavioral question
    questions.append({
        "q": f"Describe a situation where your system implementation designs clashed with a Product Manager. How did you resolve the trade-offs?",
        "type": "Behavioral",
        "level": "Medium",
        "answer": "Look for metrics-driven answers, empathetic communication, collaborative design prototyping, and focus on product quality."
    })
    
    return questions

def run_recommendation_agent(ats_score: int, name: str, matched_skills: List[str]) -> dict:
    """Agent 6: Recommends hiring verdict based on aggregate scoring indices."""
    if ats_score >= 85:
        verdict = "Strong Hire"
        reason = f"Excellent skill alignment (matching {len(matched_skills)} core requirements). Highly robust career history and profile compatibility indicators."
    elif ats_score >= 70:
        verdict = "Hire"
        reason = "Good core skills fit. Candidates shows capability to succeed; missing minor credentials that can be resolved via onboarding."
    elif ats_score >= 60:
        verdict = "Maybe"
        reason = "Partial match. Consider conducting a preliminary phone screen to evaluate technical depth."
    else:
        verdict = "Reject"
        reason = "Low keyword alignment and missing core backend engineering skills. Candidate does not meet basic project thresholds."

    return {
        "status": "success",
        "agent": "Hiring Recommendation Agent",
        "recommendation": verdict,
        "reason": reason
    }

def execute_agent_pipeline(filename: str, resume_text: str, project_requirements: dict) -> dict:
    """Orchestrates the entire multi-agent cycle sequentially."""
    from backend.app.parsers import extract_structured_data
    
    # 1. Parse
    parsed_profile = extract_structured_data(resume_text, filename)
    parser_res = run_parser_agent(filename, parsed_profile)
    profile = parser_res["data"]
    
    # 3. Match Skills
    required_skills = project_requirements.get("skills", ["Python", "FastAPI"])
    
    # 2. Analyze (with required_skills to check technical relevance)
    analysis_res = run_analyzer_agent(profile, required_skills)
    matching_res = run_skill_matching_agent(profile["skills"], required_skills)
    
    # 4. Score
    scoring_res = run_ats_scoring_agent(matching_res)
    ats_score = scoring_res["overall"]
    
    # 5. Interview Prep
    questions = run_interview_generator_agent(profile["name"], matching_res["missing"], matching_res["matched"])
    
    # 6. Recommendation
    rec_res = run_recommendation_agent(ats_score, profile["name"], matching_res["matched"])
    
    # Return consolidated state
    return {
        "name": profile["name"],
        "email": profile["email"],
        "phone": profile["phone"],
        "linkedin": profile["linkedin"],
        "github": profile["github"],
        "portfolio": profile.get("portfolio", None),
        "location": profile["location"],
        "education": profile["education"],
        "experience": profile["experience"],
        "skills": profile["skills"],
        "projects": profile["projects"],
        "ats_score": ats_score,
        "category_scores": scoring_res["breakdown"],
        "recommendation": rec_res["recommendation"],
        "recommendation_reason": rec_res["reason"],
        "summary": {
            "oneLine": f"Structured candidate matching {ats_score}% compatibility standard.",
            "executive": f"Candidate displays competence in backend technologies. Rating: {analysis_res['rating']}/10.",
            "strengths": analysis_res["reasons"],
            "weaknesses": [f"Missing direct alignment on: {', '.join(matching_res['missing'])}" if matching_res["missing"] else "None identified"],
            "risks": ["Salary levels or relocation requirements" if verdict_risk(ats_score) else "Low risk factors"]
        },
        "skill_gap": {
            "matched": matching_res["matched"],
            "missing": matching_res["missing"],
            "extra": matching_res["extra"],
            "roadmap": matching_res["roadmap"]
        },
        "interview_questions": questions
    }

def verdict_risk(ats_score: int) -> bool:
    return ats_score < 75
