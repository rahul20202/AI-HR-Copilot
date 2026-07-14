"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { LogIn, Key, Mail, Lock, ShieldAlert, Sparkles } from "lucide-react";

export default function AuthView() {
  const { login, isLoading } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"Recruiter" | "Hiring Manager" | "Admin">("Recruiter");
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    setErrorMsg("");
    const success = await login(email, role);
    if (!success) {
      setErrorMsg("Authentication failed. Please check credentials.");
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) return;
    setForgotSuccess(true);
    setTimeout(() => {
      setShowForgot(false);
      setForgotSuccess(false);
      setForgotEmail("");
    }, 2500);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-radial from-slate-900 via-slate-950 to-black p-4 relative overflow-hidden">
      {/* Background blobs for premium glassmorphism feel */}
      <div className="absolute top-1/4 left-1/4 h-80 w-80 rounded-full bg-indigo-500/10 blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-cyan-500/10 blur-[100px] animate-pulse"></div>

      <div className="w-full max-w-md animate-slide-up">
        {/* Logo Card */}
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600/10 border border-indigo-500/30 text-indigo-400 mb-3 shadow-lg shadow-indigo-500/5">
            <Sparkles className="h-7 w-7 animate-pulse" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-200 to-cyan-300 bg-clip-text text-transparent">
            AI HR Copilot
          </h1>
          <p className="text-zinc-400 mt-2 text-sm font-light">
            Enterprise Recruitment Automation Platform
          </p>
        </div>

        {/* Login Glass Panel */}
        <div className="glass-panel p-8 rounded-2xl border border-zinc-800/80 shadow-2xl relative overflow-hidden">
          {!showForgot ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <h2 className="text-xl font-semibold text-white tracking-wide">Welcome Back</h2>
              <p className="text-xs text-zinc-400">Sign in to manage projects, review evaluations, or configure AI models.</p>

              {errorMsg && (
                <div className="flex items-center gap-2 p-3 text-xs bg-red-950/40 border border-red-800/40 text-red-400 rounded-lg">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">Target Role Profile</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["Recruiter", "Hiring Manager", "Admin"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`py-2 px-1 text-xs rounded-lg border font-medium transition-all duration-150 ${
                        role === r
                          ? "bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-inner"
                          : "border-zinc-800 bg-zinc-950/40 text-zinc-400 hover:text-zinc-300 hover:bg-zinc-900/60"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">Corporate Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 h-4 w-4 text-zinc-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="recruiter@copilot.hr"
                    required
                    className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg py-3 pl-10 pr-4 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-zinc-300">Security Password</label>
                  <button
                    type="button"
                    onClick={() => setShowForgot(true)}
                    className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3.5 h-4 w-4 text-zinc-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg py-3 pl-10 pr-4 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer shadow-md shadow-indigo-600/10 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    <span>Access Dashboard</span>
                  </>
                )}
              </button>

              <div className="relative my-4 flex items-center justify-center">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-zinc-800/80"></div></div>
                <span className="relative bg-transparent px-3 text-xs text-zinc-500 uppercase tracking-widest">Or login with SSO</span>
              </div>

              {/* Google OAuth Mock Button */}
              <button
                type="button"
                onClick={() => login("google.recruiter@copilot.hr", role)}
                className="w-full py-3 px-4 bg-zinc-950/80 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer flex items-center justify-center gap-3"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.2-5.136 4.2A5.64 5.64 0 0 1 8.35 12.96a5.64 5.64 0 0 1 5.64-5.64c1.558 0 2.966.63 4.004 1.638l3.15-3.15A9.97 9.97 0 0 0 14 2.2a9.96 9.96 0 0 0-9.96 9.96c0 5.5 4.46 9.96 9.96 9.96a9.96 9.96 0 0 0 9.8-8.225H12.24Z" />
                </svg>
                <span>Continue with Google</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleForgotSubmit} className="space-y-5">
              <h2 className="text-xl font-semibold text-white tracking-wide flex items-center gap-2">
                <Key className="h-5 w-5 text-indigo-400" />
                <span>Reset Password</span>
              </h2>
              <p className="text-xs text-zinc-400">Enter your corporate email and we will send a password reset code.</p>

              {forgotSuccess && (
                <div className="p-3 text-xs bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 rounded-lg">
                  Recovery email sent! Redirecting...
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">Corporate Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 h-4 w-4 text-zinc-500" />
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="recruiter@copilot.hr"
                    required
                    className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg py-3 pl-10 pr-4 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowForgot(false)}
                  className="w-1/2 py-2.5 px-4 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-lg text-sm transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-semibold transition-all shadow-md shadow-indigo-600/10"
                >
                  Send Link
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
