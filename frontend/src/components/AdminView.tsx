"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { 
  Users, 
  Key, 
  Activity, 
  Lock, 
  UserPlus, 
  ShieldAlert, 
  Mail,
  Sliders,
  DollarSign
} from "lucide-react";

export default function AdminView() {
  const { currentUser } = useApp();
  const [users, setUsers] = useState([
    { id: "u-1", name: "Sarah Recruiter", email: "recruiter@copilot.hr", role: "Recruiter", status: "Active" },
    { id: "u-2", name: "Michael Hiring Manager", email: "manager@copilot.hr", role: "Hiring Manager", status: "Active" },
    { id: "u-3", name: "System Admin", email: "admin@copilot.hr", role: "Admin", status: "Active" }
  ]);

  const auditTrail = [
    { id: "aud-1", user: "Sarah Recruiter", action: "Uploaded 3 candidate resumes", target: "Senior Python Developer Project", ip: "192.168.1.42", timestamp: "2026-07-13 16:10" },
    { id: "aud-2", user: "System Admin", action: "Changed default LLM config to Gemini 2.5", target: "Global model settings", ip: "192.168.1.1", timestamp: "2026-07-13 14:05" },
    { id: "aud-3", user: "Michael Manager", action: "Shortlisted candidate Alex Rivera", target: "Senior Python Developer Project", ip: "192.168.1.18", timestamp: "2026-07-12 11:22" },
    { id: "aud-4", user: "Sarah Recruiter", action: "Created hiring project Senior Python Developer", target: "Hiring Project database", ip: "192.168.1.42", timestamp: "2026-07-10 09:15" }
  ];

  if (currentUser?.role !== "Admin") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-zinc-950/20 h-full">
        <ShieldAlert className="h-12 w-12 text-red-400 mb-3" />
        <h2 className="text-base font-bold text-white">Access Denied</h2>
        <p className="text-xs text-zinc-500 max-w-sm mt-1">You must possess the Administrator privilege profile to access the Admin Console settings.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-zinc-950/20 space-y-8 animate-fade-in h-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Admin Controller Console</h1>
        <p className="text-xs text-zinc-400 mt-1">Manage corporate licenses, review user actions, and track API credits usage.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Users list & subscription */}
        <div className="lg:col-span-2 space-y-6">
          {/* User Directory */}
          <div className="glass-panel p-5 rounded-2xl border border-zinc-800/80">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Users className="h-4 w-4 text-indigo-400" />
                <span>Corporate Users Directory</span>
              </h3>
              <button className="py-1.5 px-3 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer transition-colors">
                <UserPlus className="h-3.5 w-3.5" />
                <span>Invite User</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-900 text-zinc-500 font-bold">
                    <th className="py-2.5">User</th>
                    <th className="py-2.5">Email</th>
                    <th className="py-2.5">Role</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {users.map((u) => (
                    <tr key={u.id} className="text-zinc-400 font-light">
                      <td className="py-3 font-semibold text-white">{u.name}</td>
                      <td className="py-3">{u.email}</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-850 text-[10px] text-indigo-400">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block mr-1.5"></span>
                        <span>{u.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Subscription / Usage billing */}
          <div className="glass-panel p-5 rounded-2xl border border-zinc-800/80">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-indigo-400" />
              <span>Subscription & LLM usage billing</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-zinc-950/40 border border-zinc-900 rounded-xl">
                <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wide">Enterprise Plan</span>
                <span className="text-xl font-bold text-white block mt-1">$499 / mo</span>
                <span className="text-[9px] text-indigo-400 mt-2 block">Renews Aug 10, 2026</span>
              </div>
              <div className="p-4 bg-zinc-950/40 border border-zinc-900 rounded-xl">
                <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wide">AI Query Credit Units</span>
                <span className="text-xl font-bold text-white block mt-1">42,819 / 100k</span>
                <span className="text-[9px] text-zinc-500 mt-2 block">42.8% capacity used</span>
              </div>
              <div className="p-4 bg-zinc-950/40 border border-zinc-900 rounded-xl">
                <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wide">Vector Databases index</span>
                <span className="text-xl font-bold text-white block mt-1">1,244 items</span>
                <span className="text-[9px] text-emerald-400 mt-2 block">Health: Active (FAISS)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Audit Trail */}
        <div className="space-y-6">
          <div className="glass-panel p-5 rounded-2xl border border-zinc-800/80 flex flex-col h-[420px]">
            <div className="flex items-center gap-2 mb-4 border-b border-zinc-900 pb-3">
              <Activity className="h-4.5 w-4.5 text-indigo-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Security Audit Trail</h3>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
              {auditTrail.map((log) => (
                <div key={log.id} className="p-3 bg-zinc-950/40 border border-zinc-900 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between text-[9px] text-zinc-500">
                    <span className="font-semibold text-white">{log.user}</span>
                    <span>{log.timestamp}</span>
                  </div>
                  <p className="text-zinc-400 leading-relaxed font-light">{log.action}</p>
                  <div className="flex items-center justify-between text-[8px] text-zinc-600">
                    <span>IP: {log.ip}</span>
                    <span>Target: {log.target.substring(0, 15)}...</span>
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
