"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { 
  Database, 
  Search, 
  Upload, 
  FileText, 
  CheckCircle, 
  TrendingUp, 
  Tag, 
  HelpCircle,
  Shield,
  Loader2
} from "lucide-react";

export default function RagView() {
  const { addLog } = useApp();
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [uploadName, setUploadName] = useState("");
  const [uploadText, setUploadText] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // Initial Mock Guidelines Index
  const [kbDocs, setKbDocs] = useState([
    { id: "doc-1", title: "Corporate Engineering Hiring Policy.txt", size: "12.4 KB", chunks: 8, uploadedAt: "2026-07-10" },
    { id: "doc-2", title: "Technical Interview Rubric & Standards.pdf", size: "42.8 KB", chunks: 22, uploadedAt: "2026-07-11" },
    { id: "doc-3", title: "Equal Opportunity & Compensation guidelines.docx", size: "24.1 KB", chunks: 14, uploadedAt: "2026-07-12" }
  ]);

  const handleQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;

    setSearching(true);
    addLog("RAG System", `Executing semantic search for query: "${query}"`, "running");
    
    // Simulate embedding calculation and similarity lookups
    await new Promise(r => setTimeout(r, 1200));

    // Dynamic mock response based on queries
    let mockHits = [
      {
        title: "Technical Interview Rubric & Standards.pdf",
        score: 0.89,
        chunk: "...Candidates for Senior Python Developer must demonstrate experience with database optimizations (PostgreSQL/SQLAlchemy). A minimum of 5 years of active production backend engineering is required to bypass secondary screening..."
      },
      {
        title: "Corporate Engineering Hiring Policy.txt",
        score: 0.74,
        chunk: "...We enforce standardized rubrics for coding challenges. Coding challenges should focus on logical problem-solving, clean documentation, and structural testing, rather than memorized dynamic programming algorithms..."
      }
    ];

    setSearchResults(mockHits);
    setSearching(false);
    addLog("RAG System", `Search completed. Found ${mockHits.length} relevant chunks.`, "success");
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadName || !uploadText) return;

    const newDoc = {
      id: `doc-${Date.now()}`,
      title: uploadName.endsWith(".txt") ? uploadName : `${uploadName}.txt`,
      size: `${Math.round(uploadText.length / 102.4) / 10} KB`,
      chunks: Math.ceil(uploadText.length / 500),
      uploadedAt: new Date().toISOString().split("T")[0]
    };

    setKbDocs(prev => [newDoc, ...prev]);
    addLog("RAG System", `Chunked and indexed document: ${newDoc.title}`, "success");
    setUploadSuccess(true);
    setUploadName("");
    setUploadText("");

    setTimeout(() => {
      setUploadSuccess(false);
    }, 2500);
  };

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-zinc-950/20 space-y-8 animate-fade-in h-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">RAG Knowledge Base & Semantic Search</h1>
        <p className="text-xs text-zinc-400 mt-1">Upload company guidebooks and search index guidelines automatically linked to recruiter decisions.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Semantic Search Sandbox */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Query Box */}
          <div className="glass-panel p-5 rounded-2xl border border-zinc-800/80">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Search className="h-4 w-4 text-indigo-400" />
              <span>Semantic Search Interface</span>
            </h3>

            <form onSubmit={handleQuery} className="flex gap-2.5">
              <input
                type="text"
                required
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask about hiring criteria, interview rubrics, salaries, or remote policies..."
                className="flex-1 bg-zinc-950/60 border border-zinc-800 rounded-lg p-3 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={searching}
                className="py-3 px-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all shadow-md shadow-indigo-600/10"
              >
                {searching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
                <span>Retrieve</span>
              </button>
            </form>
          </div>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="space-y-4 animate-fade-in">
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Matched Policy Chunks</h4>
              
              {searchResults.map((hit, idx) => (
                <div key={idx} className="glass-panel p-5 rounded-xl border border-zinc-800/85 space-y-3">
                  <div className="flex items-center justify-between text-xs flex-wrap gap-2">
                    <div className="flex items-center gap-1.5 text-zinc-300 font-semibold">
                      <FileText className="h-4 w-4 text-indigo-400" />
                      <span>{hit.title}</span>
                    </div>
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/40 border border-emerald-900/30 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" />
                      <span>Cosine similarity: {hit.score * 100}%</span>
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed font-light bg-zinc-950/50 p-4 border border-zinc-900 rounded-lg">
                    "{hit.chunk}"
                  </p>
                </div>
              ))}
            </div>
          )}

          {searchResults.length === 0 && !searching && (
            <div className="p-10 border border-dashed border-zinc-900 rounded-2xl text-center">
              <HelpCircle className="h-9 w-9 text-zinc-800 mx-auto mb-2" />
              <p className="text-xs text-zinc-500 font-medium">Execute a query above to retrieve vector chunks.</p>
            </div>
          )}

        </div>

        {/* Right Column: Upload / Knowledge base files list */}
        <div className="space-y-6">
          
          {/* Document Ingestion Form */}
          <div className="glass-panel p-5 rounded-2xl border border-zinc-800/80">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Upload className="h-4.5 w-4.5 text-indigo-400" />
              <span>Ingest Reference Guidelines</span>
            </h3>

            <form onSubmit={handleUpload} className="space-y-4">
              {uploadSuccess && (
                <div className="p-2.5 text-xs bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 rounded-lg">
                  Guidelines indexed successfully!
                </div>
              )}
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Document Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Remote Work Policy guidelines"
                  value={uploadName}
                  onChange={(e) => setUploadName(e.target.value)}
                  className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Reference Text Contents</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Paste policies, guidelines, or standards text..."
                  value={uploadText}
                  onChange={(e) => setUploadText(e.target.value)}
                  className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
              >
                <Database className="h-4 w-4" />
                <span>Index document</span>
              </button>
            </form>
          </div>

          {/* Active Documents List */}
          <div className="glass-panel p-5 rounded-2xl border border-zinc-800/80">
            <h3 className="text-sm font-bold text-white mb-4">Vector Database index ({kbDocs.length} files)</h3>
            <div className="space-y-3">
              {kbDocs.map((doc) => (
                <div key={doc.id} className="p-3 bg-zinc-950/40 border border-zinc-900 rounded-xl space-y-1 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-white block truncate">{doc.title}</span>
                    <span className="text-[9px] text-zinc-500 block mt-0.5">{doc.size} • {doc.chunks} chunks</span>
                  </div>
                  <span className="text-[9px] text-indigo-400 bg-indigo-950/40 border border-indigo-900/30 px-2 py-0.5 rounded-full font-bold">
                    Indexed
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
