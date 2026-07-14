"use client";

import React from "react";
import { useApp } from "@/context/AppContext";
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  Cpu, 
  Database, 
  Sliders, 
  LogOut, 
  Settings2, 
  Radio, 
  Sparkles 
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const { currentUser, logout, isBackendConnected } = useApp();

  if (!currentUser) return null;

  const menuItems = [
    { id: "dashboard", label: "Overview", icon: LayoutDashboard, roles: ["Recruiter", "Hiring Manager", "Admin"] },
    { id: "projects", label: "Hiring Projects", icon: Briefcase, roles: ["Recruiter", "Hiring Manager", "Admin"] },
    { id: "candidates", label: "Pipeline & Ranking", icon: Users, roles: ["Recruiter", "Hiring Manager", "Admin"] },
    { id: "agents", label: "Agent Playground", icon: Cpu, roles: ["Recruiter", "Admin"] },
    { id: "rag", label: "RAG Knowledge", icon: Database, roles: ["Recruiter", "Admin"] },
    { id: "admin", label: "Admin Console", icon: Sliders, roles: ["Admin"] },
    { id: "settings", label: "System Settings", icon: Settings2, roles: ["Recruiter", "Hiring Manager", "Admin"] }
  ];

  const visibleMenuItems = menuItems.filter(item => item.roles.includes(currentUser.role));

  return (
    <aside className="w-64 border-r border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md flex flex-col h-screen text-zinc-300 font-sans sticky top-0 shrink-0">
      {/* Platform Branding */}
      <div className="h-16 px-6 border-b border-zinc-800/80 flex items-center gap-2.5">
        <div className="h-8 w-8 rounded-lg bg-indigo-600/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
          <Sparkles className="h-4.5 w-4.5" />
        </div>
        <div>
          <span className="font-bold text-sm text-white tracking-wide block">AI HR Copilot</span>
          <span className="text-[10px] text-zinc-500 font-light block -mt-0.5">Enterprise Platform</span>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {visibleMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                isActive
                  ? "bg-indigo-600/15 border border-indigo-500/20 text-indigo-300 shadow-inner"
                  : "border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40"
              }`}
            >
              <Icon className={`h-4.5 w-4.5 ${isActive ? "text-indigo-400" : "text-zinc-500"}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Service Connection Status */}
      <div className="px-4 py-3 border-t border-zinc-800/80 bg-zinc-900/20">
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-zinc-950/60 border border-zinc-800/80">
          <Radio className={`h-3.5 w-3.5 ${isBackendConnected ? "text-emerald-400 animate-pulse" : "text-cyan-400 animate-pulse"}`} />
          <div className="text-[10px] leading-tight">
            <span className="text-zinc-400 block font-medium">Engine Mode</span>
            <span className={isBackendConnected ? "text-emerald-400 block font-bold" : "text-cyan-400 block font-bold"}>
              {isBackendConnected ? "FastAPI Local Server" : "Simulated AI Core"}
            </span>
          </div>
        </div>
      </div>

      {/* User Session Profile */}
      <div className="p-4 border-t border-zinc-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-indigo-900/50 border border-indigo-500/30 flex items-center justify-center font-semibold text-xs text-indigo-300">
            {currentUser.avatar || currentUser.name.substring(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <span className="text-xs font-semibold text-white block truncate">{currentUser.name}</span>
            <span className="text-[10px] text-zinc-500 font-medium px-1.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 inline-block mt-0.5 leading-none">
              {currentUser.role}
            </span>
          </div>
        </div>
        <button
          onClick={logout}
          title="Sign Out"
          className="p-2 rounded-lg hover:bg-zinc-900 text-zinc-500 hover:text-red-400 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
