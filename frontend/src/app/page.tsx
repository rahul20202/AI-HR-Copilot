"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import Sidebar from "@/components/Sidebar";
import AuthView from "@/components/AuthView";
import DashboardView from "@/components/DashboardView";
import ProjectsView from "@/components/ProjectsView";
import CandidatesView from "@/components/CandidatesView";
import AgentView from "@/components/AgentView";
import RagView from "@/components/RagView";
import AdminView from "@/components/AdminView";
import SettingsView from "@/components/SettingsView";
import { Loader2 } from "lucide-react";

export default function RootPage() {
  const { currentUser, isLoading } = useApp();
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-[#07070a] text-zinc-600 dark:text-zinc-300">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
          <span className="text-xs font-medium tracking-wide">Syncing Recruitment Systems...</span>
        </div>
      </div>
    );
  }

  // Session check
  if (!currentUser) {
    return <AuthView />;
  }

  // Active view routing
  const renderActiveView = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardView />;
      case "projects":
        return <ProjectsView />;
      case "candidates":
        return <CandidatesView />;
      case "agents":
        return <AgentView />;
      case "rag":
        return <RagView />;
      case "admin":
        return <AdminView />;
      case "settings":
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-[#07070a] text-zinc-800 dark:text-zinc-100 font-sans">
      {/* Sidebar navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      {/* Central viewport */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Glow accent lines in top background */}
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent"></div>
        {renderActiveView()}
      </main>
    </div>
  );
}
