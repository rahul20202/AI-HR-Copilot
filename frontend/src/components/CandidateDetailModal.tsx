"use client";

import React, { useState } from "react";
import { Candidate, useApp } from "@/context/AppContext";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
import { 
  X, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Award, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  BookOpen, 
  FileDown, 
  UserCheck, 
  UserX,
  FileText,
  Sparkles
} from "lucide-react";

interface CandidateDetailModalProps {
  candidateId: string;
  onClose: () => void;
}

export default function CandidateDetailModal({ candidateId, onClose }: CandidateDetailModalProps) {
  const { candidates, projects, updateCandidateStatus, addLog, isBackendConnected } = useApp();
  const [activeTab, setActiveTab] = useState<"evaluation" | "skills" | "questions" | "profile">("evaluation");
  const [downloading, setDownloading] = useState<string | null>(null);

  const candidate = candidates.find(c => c.id === candidateId);
  if (!candidate) return null;

  const project = projects.find(p => p.id === candidate.projectId);

  // Recommendations styling
  const recommendationStyles = {
    "Strong Hire": "bg-emerald-950/40 border-emerald-800/40 text-emerald-400",
    "Hire": "bg-indigo-950/40 border-indigo-800/40 text-indigo-400",
    "Maybe": "bg-amber-950/40 border-amber-800/40 text-amber-400",
    "Reject": "bg-red-950/40 border-red-800/40 text-red-400"
  };

  // Compile and download report files
  const handleDownload = async (format: "PDF" | "Word" | "CSV") => {
    setDownloading(format);
    addLog("Report Generator Agent", `Assembling candidate evaluation report for ${candidate.name} in ${format} format...`, "running");
    
    // 1. Fetch real binary PDF from backend if connected
    if (isBackendConnected && format === "PDF") {
      try {
        const response = await fetch(`${API_BASE_URL}/api/candidates/${candidate.id}/reports/pdf`);
        if (response.ok) {
          const blob = await response.blob();
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `${candidate.name.replace(" ", "_")}_Evaluation_Report.pdf`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          addLog("System", `High-fidelity PDF report downloaded from backend for ${candidate.name}`, "success");
          setDownloading(null);
          return;
        }
      } catch (err) {
        console.error("Backend PDF download failed, falling back to local exporter...", err);
      }
    }

    // 2. Offline / Mock Fallback Exporters
    await new Promise(r => setTimeout(r, 1200));

    if (format === "CSV") {
      // Build a clean, double-quote escaped CSV sheet
      const csvData = [
        ["AI HR Copilot Evaluation Summary"],
        ["Field", "Detail Value"],
        ["Candidate Name", candidate.name],
        ["Project Role", project?.role || "Hiring role"],
        ["Email", candidate.email],
        ["Phone", candidate.phone],
        ["Location", candidate.location],
        ["ATS Score", `${candidate.atsScore}%`],
        ["Recommendation", candidate.recommendation],
        ["AI Reasoning Highlights", candidate.recommendationReason],
        ["Summary Digest", candidate.summary.oneLine],
        ["Top Strengths", candidate.summary.strengths.join(" | ")],
        ["Matched Skills", candidate.skillGap.matched.join(", ")],
        ["Missing Skills", candidate.skillGap.missing.join(", ") || "None"]
      ];
      
      const csvContent = csvData
        .map(row => row.map(cell => `"${(cell || "").toString().replace(/"/g, '""')}"`).join(","))
        .join("\n");
        
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${candidate.name.replace(" ", "_")}_Evaluation.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      addLog("System", `CSV spreadsheet compiled and downloaded for ${candidate.name}`, "success");
    } else {
      // Fallback structured plain text file for PDF and Word in offline mode
      const textReport = `AI HR COPILOT - CANDIDATE SCREENING SUMMARY REPORT
======================================================
CANDIDATE NAME:   ${candidate.name}
EMAIL:            ${candidate.email}
PHONE:            ${candidate.phone}
LOCATION:         ${candidate.location}

PROJECT ASSIGNED: ${project?.role || "Hiring Role"}
ATS MATCH SCORE:  ${candidate.atsScore}%
RECOMMENDATION:   ${candidate.recommendation}

------------------------------------------------------
1. AI AGENT RECRUITER VERDICT ANALYSIS:
${candidate.recommendationReason}

2. EXECUTIVE SUMMARY:
"${candidate.summary.oneLine}"

3. PROFILE STRENGTHS:
${candidate.summary.strengths.map(s => `- ${s}`).join("\n")}

4. LIMITATIONS & RISK FACTORS:
${candidate.summary.risks.map(r => `- ${r}`).join("\n")}

5. SKILLS ALIGNMENT OVERVIEW:
- Matched Skills: ${candidate.skillGap.matched.join(", ")}
- Missing Skills: ${candidate.skillGap.missing.join(", ") || "None"}
- Learning Roadmap:
${candidate.skillGap.roadmap.map((step, idx) => `  ${idx + 1}. ${step}`).join("\n")}
`;

      const blob = new Blob([textReport], { type: "text/plain;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      // Download as plain-text file to avoid zip/pdf viewer corruptions
      link.download = `${candidate.name.replace(" ", "_")}_Evaluation_Report.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      addLog("System", `Downloaded offline report in readable text (.txt) format. Launch the FastAPI server to build binary PDFs!`, "warning");
    }
    
    setDownloading(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-4xl h-[90vh] glass-panel rounded-2xl border border-zinc-800 shadow-2xl flex flex-col overflow-hidden animate-slide-up relative">
        
        {/* Modal Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-zinc-900 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="p-6 border-b border-zinc-800/80 bg-zinc-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-indigo-900/40 border border-indigo-500/30 flex items-center justify-center font-bold text-lg text-indigo-300">
              {candidate.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white leading-tight">{candidate.name}</h1>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border leading-none ${recommendationStyles[candidate.recommendation]}`}>
                  {candidate.recommendation}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                Applying for <span className="text-indigo-300 font-semibold">{project?.role || "Hiring Project"}</span>
              </p>
            </div>
          </div>
          
          {/* Action triggers */}
          <div className="flex flex-wrap items-center gap-2.5">
            {candidate.status !== "Approved" && (
              <button
                onClick={() => updateCandidateStatus(candidate.id, "Approved")}
                className="py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-md shadow-emerald-600/10"
              >
                <UserCheck className="h-4 w-4" />
                <span>Approve Match</span>
              </button>
            )}
            {candidate.status !== "Rejected" && (
              <button
                onClick={() => updateCandidateStatus(candidate.id, "Rejected")}
                className="py-2 px-3 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-red-400 hover:border-red-800/40 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <UserX className="h-4 w-4" />
                <span>Reject</span>
              </button>
            )}
          </div>
        </div>

        {/* Modal Subnavigation */}
        <div className="px-6 border-b border-zinc-800/80 bg-zinc-950/40 flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: "evaluation", label: "AI Evaluation & Match" },
            { id: "skills", label: "Skills Gap Roadmap" },
            { id: "questions", label: "Tailored Interview Prep" },
            { id: "profile", label: "Parsed Resume Profile" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 px-3 border-b-2 font-medium text-xs transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? "border-indigo-500 text-indigo-300"
                  : "border-transparent text-zinc-400 hover:text-zinc-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Modal Scroll Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* TAB 1: AI EVALUATION */}
          {activeTab === "evaluation" && (
            <div className="space-y-6">
              
              {/* ATS SCORE BREAKDOWN & EXECUTIVE SUMMARY */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Score Dial Card */}
                <div className="glass-panel p-5 rounded-xl border border-zinc-800/80 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Overall ATS Match</span>
                  <div className="relative flex items-center justify-center h-28 w-28 my-3">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="56" cy="56" r="48" stroke="rgba(255,255,255,0.03)" strokeWidth="8" fill="transparent" />
                      <circle cx="56" cy="56" r="48" stroke="url(#indigoGrad)" strokeWidth="8" fill="transparent"
                        strokeDasharray={2 * Math.PI * 48}
                        strokeDashoffset={2 * Math.PI * 48 * (1 - candidate.atsScore / 100)}
                      />
                      <defs>
                        <linearGradient id="indigoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#6366f1" />
                          <stop offset="100%" stopColor="#06b6d4" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <span className="absolute text-2xl font-black text-white">{candidate.atsScore}</span>
                  </div>
                  <span className="text-xs text-zinc-400 font-medium">Fit Compatibility Indicator</span>
                </div>

                {/* Categories breakdown */}
                <div className="glass-panel p-5 rounded-xl border border-zinc-800/80 md:col-span-2 space-y-3">
                  <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wide">Compatibility Dimensions</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: "Keyword Overlap", val: candidate.categoryScores.keywordMatch },
                      { label: "Skills Alignment", val: candidate.categoryScores.skillMatch },
                      { label: "Experience Relevance", val: candidate.categoryScores.experienceMatch },
                      { label: "Education Quality", val: candidate.categoryScores.educationMatch }
                    ].map((c, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-zinc-500">{c.label}</span>
                          <span className="text-indigo-400 font-bold">{c.val}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500" style={{ width: `${c.val}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* ONE LINE & EXECUTIVE SUMMARY */}
              <div className="glass-panel p-5 rounded-xl border border-zinc-800/80 space-y-4">
                <div>
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide block">Executive Digest</span>
                  <p className="text-sm font-semibold text-white mt-1">"{candidate.summary.oneLine}"</p>
                </div>
                <div className="h-[1px] bg-zinc-800"></div>
                <p className="text-xs text-zinc-400 leading-relaxed font-light">{candidate.summary.executive}</p>
              </div>

              {/* REASONING, STRENGTHS & RISKS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* AI Reasoning */}
                <div className="glass-panel p-5 rounded-xl border border-zinc-800/80 space-y-3">
                  <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wide flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-indigo-400" />
                    <span>AI Agent Verdict reasoning</span>
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed font-light">{candidate.recommendationReason}</p>
                </div>

                {/* Strengths & Weaknesses */}
                <div className="glass-panel p-5 rounded-xl border border-zinc-800/80 space-y-4">
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-bold text-emerald-400 uppercase tracking-wide flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Key Candidate Strengths</span>
                    </h4>
                    <ul className="space-y-1">
                      {candidate.summary.strengths.map((st, idx) => (
                        <li key={idx} className="text-xs text-zinc-400 font-light flex items-start gap-1.5">
                          <span className="text-emerald-500 mt-1 shrink-0">•</span>
                          <span>{st}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-[10px] font-bold text-amber-400 uppercase tracking-wide flex items-center gap-1">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>Limitations & Risk Factors</span>
                    </h4>
                    <ul className="space-y-1">
                      {candidate.summary.risks.map((w, idx) => (
                        <li key={idx} className="text-xs text-zinc-400 font-light flex items-start gap-1.5">
                          <span className="text-amber-500 mt-1 shrink-0">•</span>
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

              </div>

              {/* REPORT DOWNLOAD PANEL */}
              <div className="p-4 bg-indigo-950/15 border border-indigo-500/15 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-indigo-400" />
                  <div>
                    <h4 className="text-xs font-bold text-white">Generate Structured HR Reports</h4>
                    <p className="text-[10px] text-zinc-500">Download formatted intelligence sheets immediately.</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {["PDF", "Word", "CSV"].map((fmt) => (
                    <button
                      key={fmt}
                      disabled={downloading !== null}
                      onClick={() => handleDownload(fmt as any)}
                      className="py-1.5 px-3 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      <span>{downloading === fmt ? "Compiling..." : fmt}</span>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: SKILLS GAP */}
          {activeTab === "skills" && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Matched skills */}
                <div className="glass-panel p-5 rounded-xl border border-zinc-800/80 space-y-3">
                  <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wide flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Matched Core Skills</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {candidate.skillGap.matched.map((s, idx) => (
                      <span key={idx} className="text-xs px-2.5 py-1 bg-emerald-950/20 border border-emerald-900/30 text-emerald-400 rounded-lg">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing skills */}
                <div className="glass-panel p-5 rounded-xl border border-zinc-800/80 space-y-3">
                  <h3 className="text-xs font-bold text-red-400 uppercase tracking-wide flex items-center gap-1">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Missing skills</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {candidate.skillGap.missing.length > 0 ? (
                      candidate.skillGap.missing.map((s, idx) => (
                        <span key={idx} className="text-xs px-2.5 py-1 bg-red-950/20 border border-red-900/30 text-red-400 rounded-lg">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-zinc-500 font-light">None. Full alignment verified.</span>
                    )}
                  </div>
                </div>

                {/* Extra skills */}
                <div className="glass-panel p-5 rounded-xl border border-zinc-800/80 space-y-3">
                  <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wide flex items-center gap-1">
                    <Sparkles className="h-4 w-4" />
                    <span>Extra Skills (Bonus)</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {candidate.skillGap.extra.map((s, idx) => (
                      <span key={idx} className="text-xs px-2.5 py-1 bg-indigo-950/20 border border-indigo-900/30 text-indigo-400 rounded-lg">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

              </div>

              {/* Roadmaps and recommendations */}
              <div className="glass-panel p-6 rounded-2xl border border-zinc-800/80 space-y-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-indigo-400" />
                  <div>
                    <h3 className="text-sm font-bold text-white">Suggested Learning Roadmap</h3>
                    <p className="text-[10px] text-zinc-500">Automated path generated by match scoring agent</p>
                  </div>
                </div>
                <div className="space-y-3 pl-7">
                  {candidate.skillGap.roadmap.map((step, idx) => (
                    <div key={idx} className="flex gap-3 text-xs">
                      <div className="h-5 w-5 rounded-full bg-indigo-900/40 text-indigo-300 font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </div>
                      <div className="mt-0.5 text-zinc-400 leading-relaxed font-light">{step}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: INTERVIEW QUESTIONS */}
          {activeTab === "questions" && (
            <div className="space-y-5 animate-fade-in">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-sm font-bold text-white">Tailored Interview Questions</h3>
                  <p className="text-[10px] text-zinc-500">Targeted inquiries addressing resume details and candidate gaps</p>
                </div>
              </div>

              {candidate.interviewQuestions.length > 0 ? (
                <div className="space-y-4">
                  {candidate.interviewQuestions.map((q, idx) => (
                    <div key={idx} className="glass-panel p-5 rounded-xl border border-zinc-800/80 space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
                        <span className="font-bold text-white">Question {idx + 1} • <span className="text-zinc-500 font-light">{q.type}</span></span>
                        <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold ${
                          q.level === "Hard" ? "bg-red-950/20 border-red-900/30 text-red-400" : q.level === "Medium" ? "bg-amber-950/20 border-amber-900/30 text-amber-400" : "bg-emerald-950/20 border-emerald-900/30 text-emerald-400"
                        }`}>
                          {q.level} Difficulty
                        </span>
                      </div>
                      <p className="text-xs text-indigo-300 font-semibold leading-relaxed">"{q.q}"</p>
                      <div className="p-3 bg-zinc-950/50 border border-zinc-900 rounded-lg space-y-1">
                        <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wide block">Model Suggested Answer Key</span>
                        <p className="text-xs text-zinc-400 font-light leading-relaxed">{q.answer}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 border border-zinc-800 border-dashed rounded-xl text-center">
                  <HelpCircle className="h-10 w-10 text-zinc-700 mx-auto mb-2" />
                  <p className="text-xs text-zinc-500 font-medium">No customized questions generated for this profile rank.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PARSED PROFILE */}
          {activeTab === "profile" && (
            <div className="space-y-6 animate-fade-in">
              {/* Contact Info */}
              <div className="glass-panel p-5 rounded-xl border border-zinc-800/80 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="flex items-center gap-2 text-zinc-400">
                  <Mail className="h-4 w-4 text-indigo-400 shrink-0" />
                  <span className="truncate">{candidate.email}</span>
                </div>
                <div className="flex items-center gap-2 text-zinc-400">
                  <Phone className="h-4 w-4 text-indigo-400 shrink-0" />
                  <span>{candidate.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-zinc-400">
                  <MapPin className="h-4 w-4 text-indigo-400 shrink-0" />
                  <span>{candidate.location}</span>
                </div>
                <div className="flex gap-3 text-indigo-400 justify-end md:col-span-2 lg:col-span-1 items-center">
                  {candidate.linkedin && (
                    <a href={`https://${candidate.linkedin}`} target="_blank" className="hover:text-indigo-300" title="LinkedIn">
                      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                      </svg>
                    </a>
                  )}
                  {candidate.github && (
                    <a href={`https://${candidate.github}`} target="_blank" className="hover:text-indigo-300" title="GitHub">
                      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                      </svg>
                    </a>
                  )}
                  {candidate.portfolio && (
                    <a href={`https://${candidate.portfolio}`} target="_blank" className="hover:text-indigo-300" title="Portfolio">
                      <Globe className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>

              {/* Experience History */}
              <div className="glass-panel p-5 rounded-xl border border-zinc-800/80 space-y-4">
                <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wide">Professional Experience</h3>
                <div className="space-y-5">
                  {candidate.experience.map((exp, idx) => (
                    <div key={idx} className="relative pl-5 border-l border-zinc-800">
                      <div className="absolute top-1 left-0 -translate-x-[4.5px] h-2 w-2 rounded-full bg-indigo-500"></div>
                      <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
                        <span className="font-bold text-white">{exp.title} • <span className="text-indigo-300 font-semibold">{exp.company}</span></span>
                        <span className="text-zinc-500 text-[10px] font-medium">{exp.duration}</span>
                      </div>
                      {exp.description && <p className="text-xs text-zinc-400 leading-relaxed font-light mt-1">{exp.description}</p>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Education History */}
              <div className="glass-panel p-5 rounded-xl border border-zinc-800/80 space-y-4">
                <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wide">Academic Background</h3>
                <div className="space-y-3">
                  {candidate.education.map((edu, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-white block">{edu.degree}</span>
                        <span className="text-zinc-400 font-light mt-0.5 block">{edu.school}</span>
                      </div>
                      <span className="text-zinc-500 text-[10px] font-medium">{edu.year}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
