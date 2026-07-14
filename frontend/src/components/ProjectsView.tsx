"use client";

import React, { useState, useRef } from "react";
import { useApp, Project } from "@/context/AppContext";
import { 
  Plus, 
  MapPin, 
  Briefcase, 
  DollarSign, 
  UploadCloud, 
  FileText, 
  Trash2, 
  Check, 
  Sparkles,
  Search,
  X
} from "lucide-react";

export default function ProjectsView() {
  const { projects, createProject, uploadResumes, candidates } = useApp();
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || "");
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form states for new project
  const [role, setRole] = useState("");
  const [jdText, setJdText] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [experience, setExperience] = useState("5+ Years");
  const [location, setLocation] = useState("");
  const [salary, setSalary] = useState("");

  // Upload states
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  // Parse skill string into list
  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!role || !jdText) return;
    
    const skillsList = skillsText
      ? skillsText.split(",").map(s => s.trim()).filter(Boolean)
      : ["Python", "FastAPI"];

    createProject({
      role,
      responsibilities: jdText,
      skills: skillsList,
      niceToHave: ["Git", "Docker"],
      experience,
      location: location || "San Francisco, CA (Hybrid)",
      salary: salary || "$130k - $150k",
      status: "Active"
    });

    // Reset Form
    setRole("");
    setJdText("");
    setSkillsText("");
    setLocation("");
    setSalary("");
    setShowCreateModal(false);
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      const filesArray = Array.from(e.dataTransfer.files);
      setUploadFiles(prev => [...prev, ...filesArray]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setUploadFiles(prev => [...prev, ...filesArray]);
    }
  };

  const removeUploadFile = (index: number) => {
    setUploadFiles(prev => prev.filter((_, idx) => idx !== index));
  };

  const triggerUpload = async () => {
    if (uploadFiles.length === 0 || !selectedProjectId) return;
    
    // Simulate upload progress in parallel
    const tempProgress: { [key: string]: number } = {};
    uploadFiles.forEach(f => { tempProgress[f.name] = 0; });
    setUploadProgress(tempProgress);

    // Determine speed based on total file count
    const tickInterval = uploadFiles.length > 5 ? 40 : 120;

    await Promise.all(
      uploadFiles.map(async (file) => {
        for (let p = 10; p <= 100; p += 30) {
          await new Promise(r => setTimeout(r, tickInterval));
          setUploadProgress(prev => ({ ...prev, [file.name]: p }));
        }
      })
    );

    await uploadResumes(selectedProjectId, uploadFiles);
    
    // Clear files
    setUploadFiles([]);
    setUploadProgress({});
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-zinc-950/20 animate-fade-in relative">
      
      {/* Left Column: Projects List */}
      <div className="w-80 border-r border-zinc-800/80 bg-zinc-950/40 p-6 flex flex-col h-full shrink-0">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-bold text-white tracking-wide">Hiring Roles</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer transition-colors"
            title="Create Hiring Project"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {projects.map((proj) => {
            const isSelected = proj.id === selectedProjectId;
            const projectCandidates = candidates.filter(c => c.projectId === proj.id);
            return (
              <button
                key={proj.id}
                onClick={() => setSelectedProjectId(proj.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer flex flex-col gap-2 ${
                  isSelected
                    ? "bg-indigo-600/10 border-indigo-500/30 text-indigo-300 shadow-inner"
                    : "border-zinc-800 bg-zinc-950/20 text-zinc-400 hover:bg-zinc-900/40 hover:text-zinc-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    proj.status === "Active" ? "bg-emerald-950/40 border-emerald-900/30 text-emerald-400" : "bg-zinc-900 border-zinc-800 text-zinc-500"
                  } border leading-none`}>
                    {proj.status}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-medium">{proj.createdAt}</span>
                </div>
                <span className="text-sm font-semibold text-white truncate block">{proj.role}</span>
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span className="truncate max-w-[120px]">{proj.location}</span>
                  <span className="font-semibold text-indigo-400">{projectCandidates.length} Candidates</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Column: Selected Project Detail Workspace */}
      <div className="flex-1 p-8 overflow-y-auto space-y-6">
        {selectedProject ? (
          <>
            {/* Project Header Card */}
            <div className="glass-panel p-6 rounded-2xl border border-zinc-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white">{selectedProject.role}</h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-xs text-zinc-400 font-medium">
                  <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-indigo-400" />{selectedProject.location}</span>
                  <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5 text-indigo-400" />{selectedProject.experience}</span>
                  <span className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5 text-indigo-400" />{selectedProject.salary}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <span className="text-xs text-zinc-400 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg">
                  Created {selectedProject.createdAt}
                </span>
              </div>
            </div>

            {/* Split specifications vs uploader */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Job description & Requirements */}
              <div className="glass-panel p-6 rounded-2xl border border-zinc-800/80 space-y-5">
                <div>
                  <h3 className="text-sm font-bold text-white">Job Description Parser</h3>
                  <p className="text-[10px] text-zinc-500 mt-0.5">Parsed requirements from corporate JD</p>
                </div>
                
                <div className="p-4 bg-zinc-950/50 border border-zinc-900 rounded-xl">
                  <h4 className="text-xs font-semibold text-zinc-300 uppercase tracking-wide mb-1.5">Responsibilities</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed font-light">{selectedProject.responsibilities}</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-semibold text-zinc-300 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                      <span>Must-Have Skills (Keywords)</span>
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedProject.skills.map((s, idx) => (
                        <span key={idx} className="text-xs px-2.5 py-1 bg-indigo-600/10 border border-indigo-500/20 text-indigo-300 rounded-lg">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-zinc-300 uppercase tracking-wide mb-2">Preferred (Nice-to-Have)</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedProject.niceToHave?.map((s, idx) => (
                        <span key={idx} className="text-xs px-2.5 py-1 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-lg">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Uploader Box */}
              <div className="glass-panel p-6 rounded-2xl border border-zinc-800/80 flex flex-col justify-between space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-white">Resume Uploader Agent</h3>
                  <p className="text-[10px] text-zinc-500 mt-0.5">Upload resumes for automated agent parser pipeline (PDF/DOCX)</p>
                </div>

                {/* Drop Zone */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex-1 border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 min-h-[160px] ${
                    isDragging
                      ? "border-indigo-500 bg-indigo-600/5 shadow-inner"
                      : "border-zinc-800 bg-zinc-950/20 hover:border-zinc-700 hover:bg-zinc-900/10"
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    multiple
                    onChange={handleFileChange}
                    accept=".pdf,.docx,.txt"
                    className="hidden"
                  />
                  <UploadCloud className="h-10 w-10 text-indigo-400 mb-3" />
                  <span className="text-xs font-semibold text-white">Drag & drop files here</span>
                  <span className="text-[10px] text-zinc-500 mt-1">Supports PDF, DOCX, TXT (up to 200 files)</span>
                </div>

                {/* Selected files list */}
                {uploadFiles.length > 0 && (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase block tracking-wider">Queue ({uploadFiles.length} files)</span>
                    {uploadFiles.map((file, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 px-3 bg-zinc-900 border border-zinc-800 rounded-lg text-xs">
                        <div className="flex items-center gap-2 truncate max-w-[200px]">
                          <FileText className="h-4 w-4 text-indigo-400 shrink-0" />
                          <span className="text-zinc-300 font-medium truncate">{file.name}</span>
                        </div>
                        {uploadProgress[file.name] !== undefined ? (
                          <div className="flex items-center gap-2">
                            <div className="h-1 w-16 bg-zinc-800 rounded-full overflow-hidden">
                              <div className="h-full bg-indigo-500" style={{ width: `${uploadProgress[file.name]}%` }}></div>
                            </div>
                            <span className="text-[9px] font-bold text-zinc-400">{uploadProgress[file.name]}%</span>
                          </div>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeUploadFile(idx);
                            }}
                            className="p-1 rounded text-zinc-500 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload Button */}
                <button
                  disabled={uploadFiles.length === 0}
                  onClick={triggerUpload}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg ${
                    uploadFiles.length > 0
                      ? "bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer shadow-indigo-600/10"
                      : "bg-zinc-900 border border-zinc-800 text-zinc-500 cursor-not-allowed"
                  }`}
                >
                  <UploadCloud className="h-4 w-4" />
                  <span>Execute Agentic Extraction Pipeline</span>
                </button>
              </div>

            </div>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <Briefcase className="h-12 w-12 text-zinc-700 mb-3" />
            <span className="text-sm font-semibold text-zinc-500">No hiring projects found.</span>
          </div>
        )}
      </div>

      {/* CREATE PROJECT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-panel p-6 rounded-2xl border border-zinc-800 shadow-2xl relative animate-slide-up">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg hover:bg-zinc-900 text-zinc-500 hover:text-zinc-300 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="text-base font-bold text-white tracking-wide flex items-center gap-2 mb-4">
              <Plus className="h-4 w-4 text-indigo-400" />
              <span>Create Hiring Project</span>
            </h2>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Role Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Backend Engineer"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Location</label>
                  <input
                    type="text"
                    placeholder="e.g. San Francisco, CA (Hybrid)"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Budget / Salary</label>
                  <input
                    type="text"
                    placeholder="e.g. $140,000 - $160,000"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Responsibilities (Job Description Text)</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Paste details of responsibilities and scope..."
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
                ></textarea>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Skills Keywords (comma separated)</label>
                <input
                  type="text"
                  placeholder="Python, FastAPI, Postgres, Docker, AWS"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="py-2 px-4 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-300 rounded-lg text-xs transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-all shadow-md shadow-indigo-600/10"
                >
                  Parse & Initialize Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
