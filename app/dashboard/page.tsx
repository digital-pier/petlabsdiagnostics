"use client"; // <--- Needed for search interactivity

import { useState } from 'react'; // Import state to handle typing
import Link from 'next/link';
import { 
  FileText, 
  Plus, 
  Search, 
  AlertCircle, 
  CheckCircle2, 
  FlaskConical,
  LogOut,
  Bell,
  X
} from 'lucide-react';

// 1. Define the Data explicitly so we can filter it
const INITIAL_RESULTS = [
  {
    id: 1,
    patient: "Max (German Shepherd)",
    owner: "Smith",
    test: "Histopathology / Biopsy",
    status: "ready",
    time: "10m ago",
    summary: "Microscopic exam confirms Grade II Mast Cell Tumor. Margins appear clean."
  },
  {
    id: 2,
    patient: "Luna (DSH Cat)",
    owner: "Doe",
    test: "Comprehensive Bloodwork",
    status: "ready",
    time: "1h ago",
    summary: "Elevated BUN/Creatinine. Values suggest early stage renal insufficiency."
  },
  {
    id: 3,
    patient: "Cooper (Golden Retriever)",
    owner: "Johnson",
    test: "Fecal Analysis",
    status: "processing",
    time: "2h ago",
    summary: "Sample received at Medina lab. Currently in centrifugation. ETA: 3:30 PM today."
  },
  {
    id: 4,
    patient: "Bella (Quarter Horse)",
    owner: "Miller",
    test: "Equine Coggins",
    status: "processing",
    time: "4h ago",
    summary: "Sample received. Processing."
  }
];

const ResultCard = ({ result }: { result: any }) => (
  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm active:scale-[0.98] transition-transform duration-100 mb-3 cursor-pointer">
    <div className="flex justify-between items-start mb-2">
      <div className="flex items-center gap-3">
        <div className={`w-2.5 h-2.5 rounded-full ${result.status === 'ready' ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'}`} />
        <div>
          <h3 className="font-bold text-slate-900">{result.patient}</h3>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{result.test}</p>
        </div>
      </div>
      <span className="text-xs text-slate-400">{result.time}</span>
    </div>
    <div className="bg-slate-50 rounded-lg p-3 mb-3 border border-slate-100">
      <p className="text-sm text-slate-700 leading-snug">{result.summary}</p>
    </div>
    <button className="w-full py-2.5 flex items-center justify-center gap-2 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 transition-colors">
      <FileText className="w-4 h-4" />
      View Official PDF
    </button>
  </div>
);

export default function DashboardPage() {
  const [query, setQuery] = useState("");

  // 2. The Filter Logic
  // Check if the search text matches Patient, Test, OR Owner
  const filteredResults = INITIAL_RESULTS.filter((item) => {
    const searchContent = (item.patient + item.test + item.owner).toLowerCase();
    return searchContent.includes(query.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-slate-50 pb-24 font-sans">
      
      {/* Header */}
      <header className="bg-slate-900 text-white pt-12 pb-6 px-5 sticky top-0 z-30 shadow-md transition-all">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <Link href="/" className="text-slate-400 hover:text-white transition-colors">
               <LogOut className="w-5 h-5" />
            </Link>
            <h1 className="text-lg font-bold tracking-tight">Dr. Stromberg</h1>
          </div>
          <div className="relative">
             <Bell className="w-6 h-6 text-slate-300" />
             <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-900"></div>
          </div>
        </div>
        
        {/* ACTIVE SEARCH BAR */}
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)} // Updates the list instantly
            placeholder="Try 'Max', 'Biopsy', or 'Horse'..." 
            className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-400 rounded-xl py-2.5 pl-10 pr-10 text-sm focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-all"
          />
          {/* Clear Button (only shows if typing) */}
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-3 top-2.5 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      <main className="px-4 py-6">
        
        {/* Only show "Urgent" if NOT searching (Clean UX) */}
        {!query && (
          <div className="mb-6 animate-in fade-in slide-in-from-top-4">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 ml-1">Requires Attention</h2>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3 items-start shadow-sm">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-amber-900">Missing Sample Info</p>
                <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                  "Bella" (Equine Profile) - Sample labeled incorrectly.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Results Stream */}
        <div className="space-y-4">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 ml-1">
            {query ? `Search Results (${filteredResults.length})` : "Today's Results"}
          </h2>
          
          {filteredResults.length > 0 ? (
            filteredResults.map((result) => (
              <ResultCard key={result.id} result={result} />
            ))
          ) : (
            <div className="text-center py-10 text-slate-400">
              <p>No results found for "{query}"</p>
            </div>
          )}
        </div>
      </main>

      {/* FAB - Always visible */}
      <div className="fixed bottom-24 right-6 z-20">
        <button className="bg-cyan-500 hover:bg-cyan-400 text-slate-900 rounded-full p-4 shadow-xl shadow-cyan-500/20 flex items-center gap-2 pr-6 group transition-all active:scale-90">
          <Plus className="w-6 h-6" />
          <span className="font-bold">New Order</span>
        </button>
      </div>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 w-full bg-white border-t border-slate-200 py-3 px-6 flex justify-between items-end text-xs font-medium text-slate-400 z-10 pb-6 safe-area-pb">
        <div className="flex flex-col items-center text-cyan-600">
          <CheckCircle2 className="w-6 h-6 mb-1" />
          Results
        </div>
        <div className="flex flex-col items-center hover:text-slate-600">
          <FlaskConical className="w-6 h-6 mb-1" />
          Services
        </div>
        <div className="flex flex-col items-center hover:text-slate-600">
           <div className="w-6 h-6 bg-slate-200 rounded-full mb-1 border border-slate-300" />
           Profile
        </div>
      </nav>
    </div>
  );
}