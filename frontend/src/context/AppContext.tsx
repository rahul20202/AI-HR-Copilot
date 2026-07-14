"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

// Definitions
export interface User {
  id: string;
  name: string;
  email: string;
  role: "Recruiter" | "Hiring Manager" | "Admin";
  avatar?: string;
}

export interface Project {
  id: string;
  role: string;
  responsibilities: string;
  skills: string[];
  niceToHave?: string[];
  experience: string;
  location: string;
  salary: string;
  status: "Active" | "Closed" | "Draft";
  createdAt: string;
  candidatesCount: number;
}

export interface Candidate {
  id: string;
  projectId: string;
  name: string;
  email: string;
  phone: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  location: string;
  education: { degree: string; school: string; year: number }[];
  experience: { company: string; title: string; duration: string; description?: string }[];
  skills: string[];
  projects: string[];
  atsScore: number;
  categoryScores: {
    keywordMatch: number;
    skillMatch: number;
    experienceMatch: number;
    educationMatch: number;
  };
  rank: number; // 1: Gold, 2: Silver, 3: Bronze, etc.
  recommendation: "Strong Hire" | "Hire" | "Maybe" | "Reject";
  recommendationReason: string;
  summary: {
    oneLine: string;
    executive: string;
    strengths: string[];
    weaknesses: string[];
    risks: string[];
  };
  skillGap: {
    matched: string[];
    missing: string[];
    extra: string[];
    roadmap: string[];
  };
  interviewQuestions: { q: string; type: string; level: string; answer: string }[];
  status: "Screened" | "Shortlisted" | "Interviewing" | "Approved" | "Rejected";
  uploadedAt: string;
}

export interface AgentLog {
  id: string;
  agent: string;
  status: "running" | "success" | "warning" | "error";
  message: string;
  timestamp: string;
}

export interface Settings {
  defaultLLM: string;
  embeddingModel: string;
  vectorDatabase: string;
  companyName: string;
  theme: "light" | "dark";
  timezone: string;
  apiKey: string;
}

interface AppContextProps {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  candidates: Candidate[];
  setCandidates: React.Dispatch<React.SetStateAction<Candidate[]>>;
  agentLogs: AgentLog[];
  setAgentLogs: React.Dispatch<React.SetStateAction<AgentLog[]>>;
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => void;
  isLoading: boolean;
  isBackendConnected: boolean;
  addLog: (agent: string, message: string, status?: AgentLog["status"]) => void;
  login: (email: string, role: User["role"]) => Promise<boolean>;
  logout: () => void;
  createProject: (project: Omit<Project, "id" | "createdAt" | "candidatesCount">) => void;
  uploadResumes: (projectId: string, files: File[]) => Promise<void>;
  updateCandidateStatus: (candidateId: string, status: Candidate["status"]) => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

// Initial Mock Datasets
const MOCK_USER: User = {
  id: "u-1",
  name: "Sarah recruiter",
  email: "recruiter@copilot.hr",
  role: "Recruiter",
  avatar: "SR"
};

const MOCK_PROJECTS: Project[] = [
  {
    id: "proj-1",
    role: "Senior Python Developer",
    responsibilities: "Build high-throughput APIs, manage backend service mesh, optimize PostgreSQL queries, and implement vector retrieval databases for machine learning pipelines.",
    skills: ["Python", "FastAPI", "PostgreSQL", "Docker", "AWS", "SQLAlchemy"],
    niceToHave: ["Redis", "Kubernetes", "ChromaDB"],
    experience: "5+ Years",
    location: "San Francisco, CA (Hybrid)",
    salary: "$140,000 - $175,000",
    status: "Active",
    createdAt: "2026-07-10",
    candidatesCount: 3
  },
  {
    id: "proj-2",
    role: "AI Lead Architect",
    responsibilities: "Lead the development of custom LLM routing agents, build semantic RAG indexing workflows, and manage vector indexing platforms.",
    skills: ["Python", "PyTorch", "LangGraph", "ChromaDB", "Pinecone", "OpenAI API"],
    niceToHave: ["Rust", "FastAPI"],
    experience: "8+ Years",
    location: "Remote (US)",
    salary: "$190,000 - $240,000",
    status: "Active",
    createdAt: "2026-07-12",
    candidatesCount: 2
  },
  {
    id: "proj-3",
    role: "Frontend Engineer (React)",
    responsibilities: "Build highly interactive web portals, manage state synchronization, configure tailwind templates, and optimize initial loads.",
    skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
    niceToHave: ["GraphQL", "Jest"],
    experience: "3+ Years",
    location: "New York, NY",
    salary: "$120,000 - $145,000",
    status: "Draft",
    createdAt: "2026-07-13",
    candidatesCount: 0
  }
];

const MOCK_CANDIDATES: Candidate[] = [
  {
    id: "cand-1",
    projectId: "proj-1",
    name: "Alex Rivera",
    email: "alex.rivera@github.io",
    phone: "+1 (415) 399-2811",
    linkedin: "linkedin.com/in/alex-rivera-dev",
    github: "github.com/arivera-codes",
    portfolio: "arivera.codes",
    location: "Oakland, CA",
    education: [
      { degree: "B.S. Computer Science", school: "UC Berkeley", year: 2019 }
    ],
    experience: [
      { company: "Vercel", title: "Senior Software Engineer", duration: "2022 - Present", description: "Maintained framework infrastructure, optimized asset compilation pipelines, and designed resilient API server deployments." },
      { company: "Twilio", title: "Software Engineer", duration: "2019 - 2022", description: "Built telemetry trackers, restructured notification delivery routes, and maintained high availability cluster connections." }
    ],
    skills: ["Python", "FastAPI", "PostgreSQL", "Docker", "AWS", "SQLAlchemy", "Redis", "Kubernetes", "Next.js"],
    projects: ["FastAPI Edge Kit", "Docker DB Replicator"],
    atsScore: 94,
    categoryScores: {
      keywordMatch: 96,
      skillMatch: 95,
      experienceMatch: 92,
      educationMatch: 90
    },
    rank: 1,
    recommendation: "Strong Hire",
    recommendationReason: "Alex possesses exceptional technical capabilities. Having worked at Vercel and Twilio, he understands scale. His Python and FastAPI skills match our project requirements perfectly. Excellent match in location and core competencies.",
    summary: {
      oneLine: "Exceptional backend developer with Vercel and UC Berkeley credentials.",
      executive: "Alex Rivera is a highly competent software engineer with over 7 years of active programming. He has worked at world-class technology providers where he architected and optimized highly-distributed backends. He communicates cleanly and displays solid systems-thinking.",
      strengths: [
        "Extensive experience with FastAPI, Docker, and AWS",
        "Proven track record scaling backends in high-pressure environments",
        "Clear structural communication style"
      ],
      weaknesses: [
        "Expected compensation is at the top of the project's salary range",
        "Minimal experience with raw database query optimization on Oracle/MSSQL"
      ],
      risks: [
        "Highly sought-after developer; likely to receive counter-offers"
      ]
    },
    skillGap: {
      matched: ["Python", "FastAPI", "PostgreSQL", "Docker", "AWS", "SQLAlchemy", "Redis", "Kubernetes"],
      missing: [],
      extra: ["Next.js", "TypeScript", "Twilio API"],
      roadmap: [
        "No major skill gaps identified. Recruiter recommends expediting to technical screen."
      ]
    },
    interviewQuestions: [
      {
        q: "In your project 'FastAPI Edge Kit', how did you solve connection pool limits in edge deployments?",
        type: "Technical",
        level: "Hard",
        answer: "We implemented custom pool configurations, integrated a lightweight PgBouncer layer, and utilized short-lived connection pools that closed immediately after processing."
      },
      {
        q: "Describe a time you had to optimize a slow database query. What was your process?",
        type: "Technical",
        level: "Medium",
        answer: "I analyzed the execution plan using EXPLAIN ANALYZE, noted the sequential scan, added a composite index on foreign keys, and normalized the join structure, reducing the query latency by 85%."
      },
      {
        q: "How do you manage disagreements with senior engineers about system design?",
        type: "Behavioral",
        level: "Medium",
        answer: "I align on goals first. I draft simple comparative prototypes, measure actual request latencies, and let empirical performance metrics guide our team decision."
      }
    ],
    status: "Shortlisted",
    uploadedAt: "2026-07-11 10:24"
  },
  {
    id: "cand-2",
    projectId: "proj-1",
    name: "Elena Rostova",
    email: "elena.r@yandex.com",
    phone: "+44 (20) 7946-0192",
    location: "London, UK (Willing to Relocate)",
    education: [
      { degree: "M.S. Software Engineering", school: "Imperial College London", year: 2020 }
    ],
    experience: [
      { company: "Monzo Bank", title: "Backend Engineer", duration: "2020 - Present", description: "Created financial transaction handlers, optimized database query cycles, and implemented automated load-testing systems." }
    ],
    skills: ["Python", "PostgreSQL", "Docker", "SQLAlchemy", "Go", "gRPC", "Kubernetes"],
    projects: ["LedgerCore Engine", "Micro-Route Proxy"],
    atsScore: 82,
    categoryScores: {
      keywordMatch: 80,
      skillMatch: 85,
      experienceMatch: 80,
      educationMatch: 95
    },
    rank: 2,
    recommendation: "Hire",
    recommendationReason: "Elena displays a very structured approach to code and has good experience in financial backend security from Monzo. She matches the majority of our Python, PostgreSQL, and Docker guidelines, though she lacks direct FastAPI experience.",
    summary: {
      oneLine: "Competent backend developer with strong fintech and Imperial College training.",
      executive: "Elena is a meticulous software engineer with 6 years of experience, mostly in high-security banking backends. She works primarily in Python and Go, building robust APIs that follow microservices principles.",
      strengths: [
        "Highly detail-oriented, with banking-grade code compliance",
        "Strong understanding of microservices, gRPC, and Go",
        "Imperial College London honors degree"
      ],
      weaknesses: [
        "No prior experience with FastAPI (primarily uses Flask and custom Go routers)",
        "Requires relocation sponsorship"
      ],
      risks: [
        "Visa processing time might delay immediate onboarding"
      ]
    },
    skillGap: {
      matched: ["Python", "PostgreSQL", "Docker", "SQLAlchemy"],
      missing: ["FastAPI", "AWS"],
      extra: ["Go", "gRPC", "Monzo Banking APIs"],
      roadmap: [
        "Review FastAPI router routing model and dependency injection systems",
        "Complete introductory course on AWS ECS/EKS deployment pipelines"
      ]
    },
    interviewQuestions: [
      {
        q: "What architectural patterns did you use at Monzo to ensure transactional consistency?",
        type: "Technical",
        level: "Hard",
        answer: "We relied on the Saga pattern for distributed transactions, combined with event sourcing, and made sure all endpoint actions were fully idempotent."
      },
      {
        q: "How would you design a mock replacement for our database in test suites?",
        type: "Technical",
        level: "Medium",
        answer: "I would use a repository interface design, allowing us to swap the real SQLAlchemy session with an in-memory SQLite implementation or mock collection templates."
      }
    ],
    status: "Screened",
    uploadedAt: "2026-07-11 11:05"
  },
  {
    id: "cand-3",
    projectId: "proj-1",
    name: "Devon Marcus",
    email: "devon.marcus@outlook.com",
    phone: "+1 (312) 448-9023",
    location: "Chicago, IL",
    education: [
      { degree: "B.A. Information Systems", school: "DePaul University", year: 2018 }
    ],
    experience: [
      { company: "Capital One", title: "Systems Analyst", duration: "2018 - 2021", description: "Configured local database systems, created automated data processing scripts, and generated weekly reports." }
    ],
    skills: ["Python", "SQL", "HTML", "CSS", "Javascript"],
    projects: ["Data Cleaner tool", "Capital One internal reports generator"],
    atsScore: 58,
    categoryScores: {
      keywordMatch: 55,
      skillMatch: 48,
      experienceMatch: 60,
      educationMatch: 65
    },
    rank: 3,
    recommendation: "Reject",
    recommendationReason: "Devon's background is mostly as a systems analyst. He lacks experience building production backend architectures, using APIs like FastAPI, or managing container engines (Docker) and cloud setups (AWS).",
    summary: {
      oneLine: "Systems analyst with baseline python knowledge but lacks software engineering depth.",
      executive: "Devon has focused on reports automation and systems auditing. He does not show experience designing distributed systems, scaling services, or running enterprise cloud clusters.",
      strengths: [
        "Familiar with standard SQL and database reports",
        "Understands compliance and security audits"
      ],
      weaknesses: [
        "Missing crucial framework skills: FastAPI, Docker, Kubernetes, AWS",
        "No experience in high-throughput backend design"
      ],
      risks: [
        "Requires significant mentoring and training to catch up to a Senior developer role"
      ]
    },
    skillGap: {
      matched: ["Python"],
      missing: ["FastAPI", "PostgreSQL", "Docker", "AWS", "SQLAlchemy"],
      extra: ["HTML", "CSS", "Javascript"],
      roadmap: [
        "Learn core software architecture principles and API frameworks (FastAPI/Django)",
        "Build projects utilizing Docker container setups",
        "Deploy APIs to cloud platforms like AWS or Render"
      ]
    },
    interviewQuestions: [],
    status: "Screened",
    uploadedAt: "2026-07-12 09:15"
  }
];

const MOCK_LOGS: AgentLog[] = [
  { id: "log-1", agent: "Parser Agent", status: "success", message: "Parsed resume file: alex_rivera_resume.pdf. Extracted UC Berkeley degree, Vercel/Twilio experience.", timestamp: "16:10:02" },
  { id: "log-2", agent: "Analyzer Agent", status: "success", message: "Completed character profile and structural quality assessment for Alex Rivera. Score: 9.2/10.", timestamp: "16:10:05" },
  { id: "log-3", agent: "Skill Matcher Agent", status: "success", message: "Evaluated skills gap against Senior Python Developer requirements. Found 8 core skills matched.", timestamp: "16:10:08" },
  { id: "log-4", agent: "ATS Scorer Agent", status: "success", message: "Calculated final ATS Score: 94/100. Matched education, keywords, and relevance.", timestamp: "16:10:10" },
  { id: "log-5", agent: "Interview Agent", status: "success", message: "Generated 3 custom technical/behavioral interview questions for Alex Rivera.", timestamp: "16:10:14" },
  { id: "log-6", agent: "Recommendation Agent", status: "success", message: "Finalized candidate verdict: Strong Hire. Reason: Multi-scale backend expert.", timestamp: "16:10:17" }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
  const [candidates, setCandidates] = useState<Candidate[]>(MOCK_CANDIDATES);
  const [agentLogs, setAgentLogs] = useState<AgentLog[]>(MOCK_LOGS);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(false);
  const [settings, setSettings] = useState<Settings>({
    defaultLLM: "Gemini 2.5",
    embeddingModel: "text-embedding-004",
    vectorDatabase: "FAISS (In-Memory)",
    companyName: "AI HR Copilot Corp",
    theme: "dark",
    timezone: "UTC",
    apiKey: "••••••••••••••••"
  });

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedSettings = localStorage.getItem("settings");
    
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    } else {
      // Auto login in development mock environment
      setCurrentUser(MOCK_USER);
    }

    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }

    // Ping backend to check connectivity
    fetch("http://localhost:8000/api/health")
      .then((res) => {
        if (res.ok) {
          setIsBackendConnected(true);
          console.log("Connected to FastAPI Backend!");
        }
      })
      .catch(() => {
        console.warn("Backend not running. Running in frontend Mock fallback mode.");
        setIsBackendConnected(false);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  // Apply theme class to document element dynamically
  useEffect(() => {
    if (typeof window !== "undefined") {
      const root = window.document.documentElement;
      if (settings.theme === "dark") {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    }
  }, [settings.theme]);

  const addLog = (agent: string, message: string, status: AgentLog["status"] = "success") => {
    const time = new Date().toLocaleTimeString();
    setAgentLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        agent,
        status,
        message,
        timestamp: time
      },
      ...prev.slice(0, 49) // Keep last 50 logs
    ]);
  };

  const login = async (email: string, role: User["role"]): Promise<boolean> => {
    setIsLoading(true);
    try {
      // Try to call backend auth
      if (isBackendConnected) {
        const response = await fetch("http://localhost:8000/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, role })
        });
        if (response.ok) {
          const data = await response.json();
          const userObj: User = { id: data.id, name: data.name, email: data.email, role: data.role };
          setCurrentUser(userObj);
          localStorage.setItem("user", JSON.stringify(userObj));
          setIsLoading(false);
          return true;
        }
      }
      
      // Fallback Mock login
      const name = email.split("@")[0];
      const userObj: User = {
        id: `u-${Date.now()}`,
        name: name.charAt(0).toUpperCase() + name.slice(1),
        email,
        role
      };
      setCurrentUser(userObj);
      localStorage.setItem("user", JSON.stringify(userObj));
      setIsLoading(false);
      return true;
    } catch (err) {
      console.error(err);
      setIsLoading(false);
      return false;
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem("user");
  };

  const updateSettings = (newSettings: Partial<Settings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem("settings", JSON.stringify(updated));
      return updated;
    });
  };

  const createProject = (projectInfo: Omit<Project, "id" | "createdAt" | "candidatesCount">) => {
    const newProj: Project = {
      ...projectInfo,
      id: `proj-${Date.now()}`,
      createdAt: new Date().toISOString().split("T")[0],
      candidatesCount: 0
    };
    setProjects((prev) => [newProj, ...prev]);
    addLog("System", `Created new project: ${projectInfo.role}`, "success");
    
    // Sync with backend if available
    if (isBackendConnected) {
      fetch("http://localhost:8000/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProj)
      }).catch(err => console.error("Failed to sync project with backend:", err));
    }
  };

  const uploadResumes = async (projectId: string, files: File[]) => {
    addLog("Upload Agent", `Initiating upload of ${files.length} resumes...`, "running");
    
    if (isBackendConnected) {
      try {
        const formData = new FormData();
        files.forEach((file) => formData.append("files", file));
        
        const response = await fetch(`http://localhost:8000/api/projects/${projectId}/upload`, {
          method: "POST",
          body: formData
        });
        
        if (response.ok) {
          const newCandidates = await response.json();
          setCandidates((prev) => [...newCandidates, ...prev]);
          setProjects((prev) =>
            prev.map((p) =>
              p.id === projectId
                ? { ...p, candidatesCount: p.candidatesCount + files.length }
                : p
            )
          );
          addLog("System", `Successfully analyzed and loaded ${files.length} resumes.`, "success");
          return;
        }
      } catch (err) {
        console.error("Backend upload failed, utilizing high-fidelity AI agent parsing mock...", err);
      }
    }
    
    // Mock Agent Pipeline simulation (Wait for analysis)
    const isLargeBatch = files.length > 5;
    const parserDelay = isLargeBatch ? 100 : 800;
    const analyzerDelay = isLargeBatch ? 100 : 1000;
    const matcherDelay = isLargeBatch ? 50 : 600;
    const scorerDelay = isLargeBatch ? 50 : 800;

    const mockCandidatesList: Candidate[] = [];

    await Promise.all(
      files.map(async (file, idx) => {
        const mockName = file.name.replace(/\.[^/.]+$/, "").split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
        const tempId = `cand-mock-${Date.now()}-${idx}`;
        
        // Step-by-step Agent pipeline messages
        addLog("Parser Agent", `[${file.name}] Reading file contents and structure...`, "running");
        await new Promise((r) => setTimeout(r, parserDelay));
        
        addLog("Analyzer Agent", `[${file.name}] Extracting core achievements, skills, and projects...`, "running");
        await new Promise((r) => setTimeout(r, analyzerDelay));
        
        addLog("Skill Matcher Agent", `[${file.name}] Matching profile skills with role requirements...`, "running");
        await new Promise((r) => setTimeout(r, matcherDelay));
        
        addLog("ATS Scoring Agent", `[${file.name}] Calculating category overlap scores...`, "running");
        await new Promise((r) => setTimeout(r, scorerDelay));
        
        addLog("Interview Agent", `[${file.name}] Drafting project-based and behavioral questions...`, "success");
        
        // Generate mock candidate attributes based on actual project JD skills
        const activeProject = projects.find(p => p.id === projectId);
        const requiredSkills = activeProject ? activeProject.skills : ["Python", "FastAPI"];
        
        // Rotate match percentages across files in the batch to simulate realistic rankings
        const matchPercentage = idx === 0 ? 0.9 : idx === 1 ? 0.75 : 0.55;
        const matchCount = Math.max(1, Math.round(requiredSkills.length * matchPercentage));
        
        const matched = requiredSkills.slice(0, matchCount);
        const missing = requiredSkills.slice(matchCount);
        const extra = ["Docker", "Kubernetes", "AWS", "TypeScript", "Next.js", "Redis"]
          .filter(s => !requiredSkills.map(r => r.toLowerCase()).includes(s.toLowerCase()))
          .slice(0, 2);
          
        const candSkills = [...matched, ...extra];
        
        // Calculate realistic score metrics
        const keywordMatch = Math.round((matched.length / requiredSkills.length) * 100);
        const skillMatch = keywordMatch;
        const experienceMatch = Math.floor(70 + Math.random() * 25);
        const educationMatch = Math.floor(65 + Math.random() * 30);
        
        const mockScore = Math.round((skillMatch * 0.4) + (keywordMatch * 0.2) + (experienceMatch * 0.2) + (educationMatch * 0.2));
        const finalScore = Math.min(Math.max(mockScore, 0), 100);
        
        let verdict: Candidate["recommendation"] = "Maybe";
        if (finalScore >= 85) verdict = "Strong Hire";
        else if (finalScore >= 72) verdict = "Hire";
        else if (finalScore < 65) verdict = "Reject";
        
        const newCand: Candidate = {
          id: tempId,
          projectId,
          name: mockName,
          email: `${mockName.toLowerCase().replace(/\s+/g, ".")}@example.com`,
          phone: `+1 (555) ${Math.floor(100+Math.random()*900)}-${Math.floor(1000+Math.random()*9000)}`,
          location: "Remote (US)",
          education: [
            { degree: "B.S. Software Engineering", school: "State University", year: 2021 }
          ],
          experience: [
            { company: "Tech Solutions Inc.", title: "Software Engineer", duration: "2021 - Present", description: "Developed scalable APIs and maintained database connections." }
          ],
          skills: candSkills,
          projects: ["Cloud Orchestration Script", "Client Portal API"],
          atsScore: finalScore,
          categoryScores: {
            keywordMatch,
            skillMatch,
            experienceMatch,
            educationMatch
          },
          rank: idx + 4,
          recommendation: verdict,
          recommendationReason: `AI Agent matched ${matched.length} out of ${requiredSkills.length} required skills from the job description. Keyword overlap is ${keywordMatch}%. Candidate is missing experience in: ${missing.join(", ") || "none"}. Recommended next step: ${verdict === "Reject" ? "archive application" : "conduct phone screen"}.`,
          summary: {
            oneLine: `Adaptive engineer with ${finalScore}% compatibility with role.`,
            executive: `${mockName} is a software professional with solid capabilities in Python and frontend technologies. They exhibit solid background writing endpoints and dockerizing packages.`,
            strengths: ["Familiar with FastAPI & Docker", "Possesses standard React/Next.js experience"],
            weaknesses: missing.length > 0 ? [`Missing crucial skills: ${missing.join(", ")}`] : ["None identified"],
            risks: ["No major issues identified, standard background screening suggested"]
          },
          skillGap: {
            matched,
            missing,
            extra,
            roadmap: missing.length > 0 
              ? missing.map(m => `Complete training and certification path in ${m}.`) 
              : ["No major gaps identified. Advance candidate to technical screening rounds."]
          },
          interviewQuestions: [
            { q: "Explain your experience setting up Python virtual environments and Docker networks.", type: "Technical", level: "Easy", answer: "We define custom docker-compose networks to route database containers locally..." }
          ],
          status: "Screened",
          uploadedAt: new Date().toISOString().replace("T", " ").substring(0, 16)
        };
        
        mockCandidatesList.push(newCand);
        addLog("Recommendation Agent", `[${file.name}] Finalized profile. Compatibility Score: ${mockScore}. Recommendation: ${verdict}`, "success");
      })
    );

    setCandidates((prev) => [...mockCandidatesList, ...prev]);
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, candidatesCount: p.candidatesCount + files.length }
          : p
      )
    );
  };

  const updateCandidateStatus = (candidateId: string, status: Candidate["status"]) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, status } : c))
    );
    const candidateName = candidates.find(c => c.id === candidateId)?.name || "Candidate";
    addLog("System", `Moved candidate ${candidateName} to state: ${status}`, "success");
    
    // Sync with backend
    if (isBackendConnected) {
      fetch(`http://localhost:8000/api/candidates/${candidateId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      }).catch(err => console.error("Failed to sync candidate status:", err));
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        projects,
        setProjects,
        candidates,
        setCandidates,
        agentLogs,
        setAgentLogs,
        settings,
        updateSettings,
        isLoading,
        isBackendConnected,
        addLog,
        login,
        logout,
        createProject,
        uploadResumes,
        updateCandidateStatus
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
