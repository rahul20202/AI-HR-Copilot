"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { 
  Settings2, 
  Cpu, 
  Database, 
  Building, 
  MapPin, 
  Check, 
  Sparkles,
  HelpCircle,
  Sun,
  Moon
} from "lucide-react";

export default function SettingsView() {
  const { settings, updateSettings, addLog } = useApp();
  const [successMsg, setSuccessMsg] = useState("");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg("Settings updated successfully!");
    addLog("System", "Updated system global configurations", "success");
    setTimeout(() => {
      setSuccessMsg("");
    }, 2000);
  };

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-zinc-950/20 space-y-8 animate-fade-in h-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">System Configuration</h1>
        <p className="text-xs text-zinc-400 mt-1">Configure default models, API settings, and database endpoints.</p>
      </div>

      <div className="max-w-2xl">
        <form onSubmit={handleSave} className="glass-panel p-6 rounded-2xl border border-zinc-800/80 space-y-6">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 border-b border-zinc-900 pb-3">
            <Settings2 className="h-4.5 w-4.5 text-indigo-400" />
            <span>Recruiting AI Configurations</span>
          </h2>

          {successMsg && (
            <div className="p-3 text-xs bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 rounded-lg flex items-center gap-2">
              <Check className="h-4 w-4" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Model selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide flex items-center gap-1">
                <Cpu className="h-3.5 w-3.5 text-indigo-400" />
                <span>Primary LLM Agent Core</span>
              </label>
              <select
                value={settings.defaultLLM}
                onChange={(e) => updateSettings({ defaultLLM: e.target.value })}
                className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-300 focus:outline-none"
              >
                <option value="Gemini 2.5">Gemini 2.5 Pro (Recommended)</option>
                <option value="OpenAI GPT-5.5">OpenAI GPT-5.5 Preview</option>
                <option value="Claude 3.7 Sonnet">Claude 3.7 Sonnet</option>
                <option value="Llama 4 (Meta)">Llama 4 (Local/Ollama)</option>
                <option value="Mistral Large 2">Mistral Large 2</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide flex items-center gap-1">
                <Database className="h-3.5 w-3.5 text-indigo-400" />
                <span>Vector Database RAG Provider</span>
              </label>
              <select
                value={settings.vectorDatabase}
                onChange={(e) => updateSettings({ vectorDatabase: e.target.value })}
                className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-300 focus:outline-none"
              >
                <option value="FAISS (In-Memory)">FAISS (In-Memory Local)</option>
                <option value="ChromaDB">ChromaDB (Local Container)</option>
                <option value="Pinecone DB">Pinecone DB (Production Cloud)</option>
                <option value="Qdrant">Qdrant Cloud</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Embedding Engine Model</label>
              <select
                value={settings.embeddingModel}
                onChange={(e) => updateSettings({ embeddingModel: e.target.value })}
                className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-300 focus:outline-none"
              >
                <option value="text-embedding-004">text-embedding-004 (Google)</option>
                <option value="text-embedding-3-small">text-embedding-3-small (OpenAI)</option>
                <option value="all-MiniLM-L6-v2">all-MiniLM-L6-v2 (Local SentenceTransformers)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Default Timezone</label>
              <select
                value={settings.timezone}
                onChange={(e) => updateSettings({ timezone: e.target.value })}
                className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-300 focus:outline-none"
              >
                <option value="UTC">UTC (Coordinated Universal Time)</option>
                <option value="EST">EST (Eastern Standard Time)</option>
                <option value="PST">PST (Pacific Standard Time)</option>
                <option value="IST">IST (Indian Standard Time)</option>
              </select>
            </div>
          </div>

          <div className="h-[1px] bg-zinc-900"></div>

          {/* Branding & API Keys */}
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Building className="h-4.5 w-4.5 text-indigo-400" />
            <span>Company Branding & Credentials</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Corporate Branding Label</label>
              <input
                type="text"
                required
                value={settings.companyName}
                onChange={(e) => updateSettings({ companyName: e.target.value })}
                className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">LLM Master API Key</label>
              <input
                type="password"
                value={settings.apiKey}
                onChange={(e) => updateSettings({ apiKey: e.target.value })}
                className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="h-[1px] bg-zinc-900"></div>

          {/* Theme Preference toggling */}
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-white block">Theme Mode</span>
              <span className="text-[10px] text-zinc-500 block">Switch styling theme preferences</span>
            </div>
            <div className="flex items-center gap-1.5 p-1 rounded-lg bg-zinc-900 border border-zinc-800">
              <button
                type="button"
                onClick={() => updateSettings({ theme: "light" })}
                className={`p-1.5 rounded-lg text-xs cursor-pointer ${
                  settings.theme === "light" 
                    ? "bg-indigo-600/10 text-indigo-400 border border-indigo-500/25" 
                    : "text-zinc-500 hover:text-zinc-300 border border-transparent"
                }`}
              >
                <Sun className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ theme: "dark" })}
                className={`p-1.5 rounded-lg text-xs cursor-pointer ${
                  settings.theme === "dark" 
                    ? "bg-indigo-600/10 text-indigo-400 border border-indigo-500/25" 
                    : "text-zinc-500 hover:text-zinc-300 border border-transparent"
                }`}
              >
                <Moon className="h-4 w-4" />
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Check className="h-4 w-4" />
            <span>Save Global Configuration</span>
          </button>
        </form>
      </div>
    </div>
  );
}
