"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { 
  Cpu, 
  Play, 
  Terminal, 
  CheckCircle2, 
  AlertTriangle, 
  Loader2, 
  RefreshCw,
  Sparkles,
  Info
} from "lucide-react";

export default function AgentView() {
  const { agentLogs, addLog, isBackendConnected } = useApp();
  const [runningAgent, setRunningAgent] = useState<string | null>(null);

  const agentsList = [
    { name: "Resume Parser Agent", desc: "Extracts contact, education, and work history blocks into typed JSON templates.", icon: Cpu },
    { name: "Resume Analyzer Agent", desc: "Evaluates project quality, achievements, career progression, and leadership.", icon: Cpu },
    { name: "Skill Matching Agent", desc: "Compares profile technologies with job descriptions to compute gaps.", icon: Cpu },
    { name: "ATS Scoring Agent", desc: "Formulates keyword, education, and formatting compatibility indexes (0-100).", icon: Cpu },
    { name: "Interview Generator Agent", desc: "Builds tailored coding, technical, and behavioral inquiry catalogs with answers.", icon: Cpu },
    { name: "Hiring Recommendation Agent", desc: "Aggregates evaluations to issue Hire/Reject verdicts with structured arguments.", icon: Cpu },
    { name: "Report Generator Agent", desc: "Compiles formatted PDF sheets, Word reports, and spreadsheet candidate summaries.", icon: Cpu }
  ];

  const handleTriggerAgent = async (agentName: string) => {
    setRunningAgent(agentName);
    addLog(agentName, `Initializing execution cycle...`, "running");
    
    // Simulate multi-step agent reasoning
    await new Promise(r => setTimeout(r, 800));
    addLog(agentName, `Validating configuration files and database schema...`, "running");
    
    await new Promise(r => setTimeout(r, 1000));
    addLog(agentName, `Ingesting active candidate profiles and parsing logs...`, "running");
    
    await new Promise(r => setTimeout(r, 800));
    addLog(agentName, `Execution completed successfully. Sync finalized.`, "success");
    setRunningAgent(null);
  };

  const triggerFullSuite = async () => {
    for (let agent of agentsList) {
      setRunningAgent(agent.name);
      addLog("Orchestrator", `Triggering: ${agent.name}`, "running");
      await new Promise(r => setTimeout(r, 600));
      addLog(agent.name, `Processing task logs...`, "success");
    }
    addLog("Orchestrator", "Full recruiting suite evaluation finished.", "success");
    setRunningAgent(null);
  };

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-zinc-950/20 space-y-8 animate-fade-in h-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Agent Playground & Diagnostics</h1>
          <p className="text-xs text-zinc-400 mt-1">Monitor, trigger, and inspect individual recruiting AI agents in real-time.</p>
        </div>
        <button
          onClick={triggerFullSuite}
          disabled={runningAgent !== null}
          className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-850 disabled:text-zinc-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors shadow-lg shadow-indigo-600/10"
        >
          {runningAgent ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          <span>Run Orchestration Suite</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Agents List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-panel p-5 rounded-2xl border border-zinc-800/80">
            <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              <span>Independent Agent Modules</span>
            </h2>

            <div className="space-y-3.5">
              {agentsList.map((agent, idx) => {
                const isCurrent = runningAgent === agent.name;
                return (
                  <div 
                    key={idx} 
                    className={`p-4 bg-zinc-950/40 border rounded-xl flex items-start justify-between gap-4 transition-all duration-200 ${
                      isCurrent ? "border-indigo-500 shadow-inner" : "border-zinc-900 hover:border-zinc-800"
                    }`}
                  >
                    <div className="flex gap-3">
                      <div className={`h-9 w-9 rounded-lg flex items-center justify-center border ${
                        isCurrent 
                          ? "bg-indigo-600/10 border-indigo-500/20 text-indigo-400" 
                          : "bg-zinc-900 border-zinc-800 text-zinc-400"
                      }`}>
                        <Cpu className={`h-4.5 w-4.5 ${isCurrent ? "animate-pulse" : ""}`} />
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-white">{agent.name}</h3>
                        <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed font-light">{agent.desc}</p>
                      </div>
                    </div>

                    <button
                      disabled={runningAgent !== null}
                      onClick={() => handleTriggerAgent(agent.name)}
                      className={`p-2 rounded-lg border text-xs font-bold flex items-center gap-1 cursor-pointer transition-all ${
                        isCurrent 
                          ? "bg-indigo-950/40 border-indigo-900/30 text-indigo-400" 
                          : "bg-zinc-900 border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {isCurrent ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Terminal Logs */}
        <div className="space-y-6">
          <div className="glass-panel p-5 rounded-2xl border border-zinc-800/80 flex flex-col h-[520px]">
            <div className="flex items-center justify-between mb-4 border-b border-zinc-900 pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="h-4.5 w-4.5 text-indigo-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Agent Diagnostics log</h3>
              </div>
              <span className="text-[9px] text-emerald-400 bg-emerald-950/40 border border-emerald-900/30 px-2 py-0.5 rounded-full font-bold">
                Online
              </span>
            </div>

            {/* Scrollable console */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 font-mono text-[10px] leading-relaxed">
              {agentLogs.map((log) => {
                let statusColor = "text-emerald-400";
                if (log.status === "running") statusColor = "text-indigo-400";
                if (log.status === "warning") statusColor = "text-amber-400";
                if (log.status === "error") statusColor = "text-red-400";

                return (
                  <div key={log.id} className="p-2.5 bg-black/40 border border-zinc-900 rounded-lg">
                    <div className="flex items-center justify-between gap-1.5 mb-1 text-[9px] text-zinc-500">
                      <span className={`font-semibold ${statusColor}`}>{log.agent}</span>
                      <span>{log.timestamp}</span>
                    </div>
                    <p className="text-zinc-300 font-light">{log.message}</p>
                  </div>
                );
              })}
              {agentLogs.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center text-zinc-600">
                  <Info className="h-8 w-8 text-zinc-800 mb-2" />
                  <span className="font-light">Diagnostics cache is empty.</span>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
