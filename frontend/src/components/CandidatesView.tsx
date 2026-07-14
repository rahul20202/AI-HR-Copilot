"use client";

import React, { useState } from "react";
import { useApp, Candidate } from "@/context/AppContext";
import { 
  Search, 
  Filter, 
  LayoutGrid, 
  ListCollapse, 
  Award, 
  Sparkles, 
  ChevronRight, 
  HelpCircle,
  TrendingUp,
  MapPin,
  Clock,
  ExternalLink
} from "lucide-react";
import CandidateDetailModal from "./CandidateDetailModal";

export default function CandidatesView() {
  const { candidates, projects, updateCandidateStatus } = useApp();
  const [selectedProjectId, setSelectedProjectId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"ats" | "exp" | "skill" | "recent">("ats");
  const [viewMode, setViewMode] = useState<"ranking" | "kanban">("ranking");
  const [activeCandidateId, setActiveCandidateId] = useState<string | null>(null);

  // Recommendations styling
  const badgeStyles = {
    "Strong Hire": "bg-emerald-950/40 border-emerald-900/30 text-emerald-400",
    "Hire": "bg-indigo-950/40 border-indigo-900/30 text-indigo-400",
    "Maybe": "bg-amber-950/40 border-amber-900/30 text-amber-400",
    "Reject": "bg-red-950/40 border-red-900/30 text-red-400"
  };

  // Medal styling for ranks
  const medalColors = {
    1: "bg-amber-400/10 border-amber-500/30 text-amber-400", // Gold
    2: "bg-slate-300/10 border-slate-400/30 text-slate-300", // Silver
    3: "bg-amber-700/10 border-amber-800/30 text-amber-600"  // Bronze
  };

  // Filtering candidates
  const filteredCandidates = candidates
    .filter(c => {
      const matchProject = selectedProjectId === "all" || c.projectId === selectedProjectId;
      
      const searchLower = searchQuery.toLowerCase();
      const matchSearch = 
        c.name.toLowerCase().includes(searchLower) ||
        c.skills.some(s => s.toLowerCase().includes(searchLower)) ||
        c.location.toLowerCase().includes(searchLower) ||
        c.education.some(e => e.school.toLowerCase().includes(searchLower));
        
      return matchProject && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === "ats") return b.atsScore - a.atsScore;
      if (sortBy === "skill") return b.categoryScores.skillMatch - a.categoryScores.skillMatch;
      if (sortBy === "exp") return b.categoryScores.experienceMatch - a.categoryScores.experienceMatch;
      // default: recent
      return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
    });

  // Kanban Pipeline Stages
  const stages: Candidate["status"][] = ["Screened", "Shortlisted", "Interviewing", "Approved", "Rejected"];

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData("text/plain", id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, stage: Candidate["status"]) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (id) {
      updateCandidateStatus(id, stage);
    }
  };

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-zinc-950/20 space-y-8 animate-fade-in relative h-full">
      
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Candidates & Pipeline</h1>
          <p className="text-xs text-zinc-400 mt-1">Automatic match sorting, medal awards, and pipeline adjustments.</p>
        </div>
        
        {/* Toggle between views */}
        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-zinc-900 border border-zinc-800/80">
          <button
            onClick={() => setViewMode("ranking")}
            className={`py-1.5 px-3 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
              viewMode === "ranking" ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/20" : "text-zinc-500 hover:text-zinc-300 border border-transparent"
            }`}
          >
            <ListCollapse className="h-4 w-4" />
            <span>Medal Rankings</span>
          </button>
          <button
            onClick={() => setViewMode("kanban")}
            className={`py-1.5 px-3 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
              viewMode === "kanban" ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/20" : "text-zinc-500 hover:text-zinc-300 border border-transparent"
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            <span>Kanban Board</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 glass-panel rounded-2xl border border-zinc-800/80 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        {/* Search */}
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search candidates by name, skills, universities, location..."
            className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* Project Selector */}
        <div>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-300 focus:outline-none"
          >
            <option value="all">All Hiring Roles</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.role}</option>
            ))}
          </select>
        </div>

        {/* Sort Selector */}
        <div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-300 focus:outline-none"
          >
            <option value="ats">Sort by ATS Match Score</option>
            <option value="skill">Sort by Skill Compatibility</option>
            <option value="exp">Sort by Years of Experience</option>
            <option value="recent">Sort by Upload Date</option>
          </select>
        </div>
      </div>

      {/* VIEW MODES */}

      {/* 1. RANKING VIEW */}
      {viewMode === "ranking" && (
        <div className="space-y-4">
          {filteredCandidates.length > 0 ? (
            filteredCandidates.map((cand, index) => {
              const project = projects.find(p => p.id === cand.projectId);
              const rank = index + 1;
              const hasMedal = rank <= 3;
              
              return (
                <div
                  key={cand.id}
                  onClick={() => setActiveCandidateId(cand.id)}
                  className="glass-card p-5 border border-zinc-850 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:border-indigo-500/25 transition-all relative overflow-hidden"
                >
                  {/* Left Column info */}
                  <div className="flex items-center gap-4">
                    {/* Medal / Rank Indicator */}
                    <div className={`h-11 w-11 shrink-0 rounded-xl flex items-center justify-center border font-bold text-sm ${
                      hasMedal 
                        ? medalColors[rank as 1|2|3] 
                        : "bg-zinc-950/60 border-zinc-800/80 text-zinc-500"
                    }`}>
                      {hasMedal ? <Award className="h-5 w-5" /> : `#${rank}`}
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm text-white">{cand.name}</h3>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border leading-none ${badgeStyles[cand.recommendation]}`}>
                          {cand.recommendation}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-4 mt-1.5 text-xs text-zinc-500 font-medium">
                        <span className="text-indigo-400">{project?.role || "Project role"}</span>
                        <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{cand.location}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />Uploaded {cand.uploadedAt.substring(0, 10)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Skills preview tags */}
                  <div className="hidden md:flex flex-wrap gap-1.5 max-w-sm">
                    {cand.skills.slice(0, 4).map((s, idx) => (
                      <span key={idx} className="text-[10px] px-2 py-0.5 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-md">
                        {s}
                      </span>
                    ))}
                    {cand.skills.length > 4 && (
                      <span className="text-[9px] text-zinc-500 font-medium pt-1">+{cand.skills.length - 4} more</span>
                    )}
                  </div>

                  {/* Right Column: Score Dial */}
                  <div className="flex items-center justify-between md:justify-end gap-5 border-t border-zinc-800/40 md:border-none pt-3 md:pt-0">
                    <div className="text-left md:text-right">
                      <span className="text-[9px] text-zinc-500 block uppercase tracking-wider">ATS Score</span>
                      <span className="text-2xl font-black text-white">{cand.atsScore}</span>
                    </div>
                    <div className="h-9 w-9 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-indigo-400 hover:border-indigo-500/30 transition-colors">
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </div>

                </div>
              );
            })
          ) : (
            <div className="p-12 border border-dashed border-zinc-800 rounded-2xl text-center">
              <HelpCircle className="h-10 w-10 text-zinc-700 mx-auto mb-2" />
              <p className="text-xs text-zinc-500 font-medium">No candidates fit this filter criterion.</p>
            </div>
          )}
        </div>
      )}

      {/* 2. KANBAN BOARD */}
      {viewMode === "kanban" && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto min-h-[500px]">
          {stages.map((stage) => {
            const stageCandidates = filteredCandidates.filter(c => c.status === stage);
            
            return (
              <div
                key={stage}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, stage)}
                className="flex flex-col bg-zinc-950/40 border border-zinc-800/80 rounded-2xl p-4 min-w-[200px]"
              >
                {/* Stage Header */}
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-zinc-900">
                  <span className="text-xs font-bold text-white tracking-wide">{stage}</span>
                  <span className="text-[10px] bg-zinc-900 border border-zinc-800 text-indigo-400 px-2 py-0.5 rounded-full font-bold">
                    {stageCandidates.length}
                  </span>
                </div>

                {/* Candidates List */}
                <div className="flex-1 space-y-3">
                  {stageCandidates.map((c) => {
                    const project = projects.find(p => p.id === c.projectId);
                    return (
                      <div
                        key={c.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, c.id)}
                        onClick={() => setActiveCandidateId(c.id)}
                        className="p-3.5 bg-zinc-900/60 border border-zinc-850 hover:border-indigo-500/25 rounded-xl cursor-grab active:cursor-grabbing hover:bg-zinc-900 transition-all flex flex-col gap-2 relative group"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-white truncate max-w-[110px]">{c.name}</span>
                          <span className="text-[10px] font-black text-indigo-400">{c.atsScore}</span>
                        </div>
                        <span className="text-[10px] text-zinc-500 font-medium truncate block">{project?.role}</span>
                        <div className="flex items-center justify-between text-[9px] text-zinc-500 mt-1 border-t border-zinc-900 pt-2">
                          <span>{c.location}</span>
                          <ExternalLink className="h-3 w-3 text-zinc-600 group-hover:text-indigo-400 transition-colors" />
                        </div>
                      </div>
                    );
                  })}
                  {stageCandidates.length === 0 && (
                    <div className="h-24 border border-dashed border-zinc-900 rounded-xl flex items-center justify-center">
                      <span className="text-[10px] text-zinc-600 font-light">Drop cards here</span>
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* DETAIL MODAL PANEL */}
      {activeCandidateId && (
        <CandidateDetailModal
          candidateId={activeCandidateId}
          onClose={() => setActiveCandidateId(null)}
        />
      )}

    </div>
  );
}
