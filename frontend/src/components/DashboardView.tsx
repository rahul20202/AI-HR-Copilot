"use client";

import React from "react";
import { useApp } from "@/context/AppContext";
import { 
  Briefcase, 
  Users, 
  Award, 
  Calendar, 
  TrendingUp, 
  FileText, 
  ListTodo, 
  Sparkles, 
  ArrowRight,
  BrainCircuit
} from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  AreaChart, 
  Area,
  PieChart,
  Pie,
  Cell
} from "recharts";

export default function DashboardView() {
  const { projects, candidates, agentLogs } = useApp();

  // Metrics calculations
  const totalProjects = projects.length;
  const totalCandidates = candidates.length;
  
  const avgAtsScore = totalCandidates > 0 
    ? Math.round(candidates.reduce((acc, c) => acc + c.atsScore, 0) / totalCandidates) 
    : 0;

  const activeInterviews = candidates.filter(c => c.status === "Interviewing").length || 1;

  // Chart data: Hiring Funnel
  const funnelData = [
    { name: "Screened", count: candidates.filter(c => c.status === "Screened").length },
    { name: "Shortlisted", count: candidates.filter(c => c.status === "Shortlisted").length },
    { name: "Interviewing", count: candidates.filter(c => c.status === "Interviewing").length },
    { name: "Approved", count: candidates.filter(c => c.status === "Approved").length },
    { name: "Rejected", count: candidates.filter(c => c.status === "Rejected").length }
  ];

  // Chart data: Top skills distribution
  const allSkills = candidates.flatMap(c => c.skills);
  const skillCounts: Record<string, number> = {};
  allSkills.forEach(s => {
    skillCounts[s] = (skillCounts[s] || 0) + 1;
  });
  
  const topSkillsData = Object.entries(skillCounts)
    .map(([name, value]) => ({ name, count: value }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // Skill distributions for custom chart
  const COLORS = ["#6366f1", "#06b6d4", "#3b82f6", "#10b981", "#f59e0b", "#ec4899"];

  // Activity Timeline
  const recentActivities = [
    { id: "act-1", title: "New Resume Uploaded", desc: "Alex Rivera applied for Senior Python Developer", time: "2 hrs ago", type: "upload" },
    { id: "act-2", title: "Candidate Shortlisted", desc: "Elena Rostova score verified at 82%", time: "4 hrs ago", type: "shortlist" },
    { id: "act-3", title: "Questions Generated", desc: "Interview prep ready for Senior Python Developer", time: "1 day ago", type: "questions" },
    { id: "act-4", title: "Hiring Approved", desc: "Alex Rivera was moved to approved status", time: "2 days ago", type: "approved" }
  ];

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-zinc-950/20 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Recruitment Intelligence Hub</h1>
          <p className="text-xs text-zinc-400 mt-1">Real-time candidate metrics, AI screening logs, and evaluation funnel.</p>
        </div>
        <div className="flex items-center gap-2 p-2 px-3 rounded-lg bg-zinc-900 border border-zinc-800/80">
          <Calendar className="h-4 w-4 text-indigo-400" />
          <span className="text-xs text-zinc-300 font-medium">Monday, July 13, 2026</span>
        </div>
      </div>

      {/* Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        {[
          { label: "Hiring Projects", value: totalProjects, icon: Briefcase, color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20" },
          { label: "Active Pipeline", value: totalCandidates, icon: Users, color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20" },
          { label: "Average ATS Score", value: `${avgAtsScore}%`, icon: Award, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
          { label: "Candidates interviewing", value: activeInterviews, icon: Calendar, color: "text-amber-400 bg-amber-500/10 border-amber-500/20" }
        ].map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="glass-card p-6 flex items-center justify-between">
              <div>
                <span className="text-xs text-zinc-500 font-medium block">{card.label}</span>
                <span className="text-3xl font-bold text-white mt-2 block">{card.value}</span>
              </div>
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center border ${card.color}`}>
                <Icon className="h-5.5 w-5.5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Content Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Funnel & Chart Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Funnel Graph */}
          <div className="glass-panel p-6 rounded-2xl border border-zinc-800/80">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-sm font-semibold text-white">Hiring Pipeline Funnel</h3>
                <p className="text-[10px] text-zinc-500 mt-0.5">Distribution of candidate applications across stages</p>
              </div>
              <TrendingUp className="h-4 w-4 text-zinc-500" />
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={funnelData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorFunnel" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#52525b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#52525b" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#18181b", borderColor: "#27272a", borderRadius: "8px" }} 
                    labelStyle={{ color: "#a1a1aa", fontSize: "11px", fontWeight: "bold" }}
                    itemStyle={{ color: "#fff", fontSize: "12px" }}
                  />
                  <Area type="monotone" dataKey="count" stroke="#818cf8" strokeWidth={2} fillOpacity={1} fill="url(#colorFunnel)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Skill Analytics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Top Skills Chart */}
            <div className="glass-panel p-6 rounded-2xl border border-zinc-800/80">
              <h3 className="text-sm font-semibold text-white mb-4">Top Candidate Skills</h3>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topSkillsData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
                    <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#18181b", borderColor: "#27272a", borderRadius: "8px" }}
                      itemStyle={{ color: "#fff", fontSize: "11px" }}
                    />
                    <Bar dataKey="count" fill="#818cf8" radius={[4, 4, 0, 0]}>
                      {topSkillsData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Skill Gap Analysis Summary */}
            <div className="glass-panel p-6 rounded-2xl border border-zinc-800/80 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white mb-2">Skill Gap Analysis</h3>
                <p className="text-[10px] text-zinc-500 mb-4">Average talent gaps mapped across job descriptions</p>
                <div className="space-y-3">
                  {[
                    { label: "Python Frameworks", value: 92, status: "Excellent overlap" },
                    { label: "Cloud Deployments (AWS/GCP)", value: 68, status: "Moderate gap" },
                    { label: "Relational DBs (Postgres)", value: 85, status: "Strong overlap" },
                    { label: "NoSQL Caching (Redis)", value: 45, status: "Significant gap" }
                  ].map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-400 font-medium">{item.label}</span>
                        <span className="text-indigo-400 font-bold">{item.value}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-zinc-800/80 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${item.value > 80 ? "bg-emerald-500" : item.value > 60 ? "bg-amber-500" : "bg-red-500"}`}
                          style={{ width: `${item.value}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Dashboard Sidebar Column */}
        <div className="space-y-6">
          {/* AI Insights Card */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-900/40 via-indigo-950/20 to-zinc-950 border border-indigo-500/25 relative overflow-hidden shadow-lg shadow-indigo-500/5">
            <div className="absolute top-0 right-0 p-3 text-indigo-400 opacity-20">
              <BrainCircuit className="h-20 w-20" />
            </div>
            <div className="flex items-center gap-2 text-indigo-300 font-semibold text-xs mb-3">
              <Sparkles className="h-4 w-4 animate-pulse" />
              <span>AI RECRUITER INSIGHTS</span>
            </div>
            <h4 className="text-white text-sm font-bold leading-snug">
              Alex Rivera ranks in the 94th percentile for Senior Python Developer
            </h4>
            <p className="text-zinc-400 text-xs mt-2 leading-relaxed">
              Alex displays advanced experience scaling backend infrastructure and using FastAPI. He matches all must-have skills. Recommend fast-tracking directly to technical evaluation.
            </p>
            <div className="mt-4 pt-3 border-t border-indigo-500/10 flex items-center justify-between text-xs">
              <span className="text-indigo-300 font-medium">Verify credentials</span>
              <ArrowRight className="h-3.5 w-3.5 text-indigo-300" />
            </div>
          </div>

          {/* Upload Status Card */}
          <div className="glass-panel p-6 rounded-2xl border border-zinc-800/80">
            <h3 className="text-sm font-semibold text-white mb-4">Resume Parsing Engine</h3>
            <div className="space-y-3">
              {[
                { name: "alex_rivera_resume.pdf", size: "124 KB", status: "Analyzed", progress: 100 },
                { name: "elena_rostova.pdf", size: "98 KB", status: "Analyzed", progress: 100 },
                { name: "devon_marcus.docx", size: "142 KB", status: "Analyzed", progress: 100 }
              ].map((file, idx) => (
                <div key={idx} className="p-3 bg-zinc-950/40 border border-zinc-900 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-indigo-400" />
                      <span className="text-zinc-300 font-medium truncate max-w-[120px]">{file.name}</span>
                    </div>
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-900/30">
                      {file.status}
                    </span>
                  </div>
                  <div className="h-1 w-full bg-zinc-900 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500" style={{ width: `${file.progress}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Timeline */}
          <div className="glass-panel p-6 rounded-2xl border border-zinc-800/80">
            <h3 className="text-sm font-semibold text-white mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {recentActivities.map((act) => (
                <div key={act.id} className="flex gap-3 text-xs">
                  <div className="relative flex flex-col items-center">
                    <div className="h-2 w-2 rounded-full bg-indigo-500 z-10"></div>
                    <div className="w-[1px] h-10 bg-zinc-800 -mb-1 mt-1"></div>
                  </div>
                  <div className="-mt-1">
                    <span className="text-zinc-300 font-semibold block">{act.title}</span>
                    <span className="text-[10px] text-zinc-500 block mt-0.5">{act.desc}</span>
                    <span className="text-[9px] text-indigo-400 font-light block mt-1">{act.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
