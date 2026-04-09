import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FileText, Brain, ClipboardList, Clock, ChevronRight,
  Upload, Zap,
} from "lucide-react";
import { getAllDocuments, getAllFlashcardSets } from "../services/api";

function activityIcon(type) {
  if (type.includes("Quiz"))      return <ClipboardList size={14} className="text-green-400" />;
  if (type.includes("Flashcard")) return <Brain size={14} className="text-purple-400" />;
  if (type.includes("Summary"))   return <FileText size={14} className="text-yellow-400" />;
  return <FileText size={14} className="text-blue-400" />;
}

function timeAgo(isoString) {
  if (!isoString) return "";
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function Dashboard() {
  const [stats, setStats] = useState({ documents: 0, flashcardSets: 0, quizzes: 0 });
  const [recentActivity, setRecentActivity] = useState([]);
  const [recentDocs, setRecentDocs] = useState([]);

  useEffect(() => {
    // Load local history
    const quizzes = JSON.parse(localStorage.getItem("quizHistory") || "[]");
    const activity = JSON.parse(localStorage.getItem("recentActivity") || "[]");
    
    setStats(prev => ({ ...prev, quizzes: quizzes.length }));
    setRecentActivity(activity.slice(0, 6));

    // Load actual DB stats
    const fetchRealStats = async () => {
      try {
        // 1. Get real documents
        const docRes = await getAllDocuments();
        const docs = docRes.data?.data || docRes.data || [];
        
        if (Array.isArray(docs)) {
          setStats(prev => ({ ...prev, documents: docs.length }));
          // Sort by newest first, take top 3
          const sortedDocs = docs.sort((a, b) => new Date(b.uploadDate || b.uploadedAt) - new Date(a.uploadDate || a.uploadedAt));
          setRecentDocs(sortedDocs.slice(0, 3));
        }

        // 2. Get real flashcard set count
        const setRes = await getAllFlashcardSets();
        const sets = setRes.data?.data || setRes.data || [];
        if (Array.isArray(sets)) {
          setStats(prev => ({ ...prev, flashcardSets: sets.length }));
        }

      } catch (err) {
        console.error("Failed to load dashboard stats from backend:", err);
      }
    };

    fetchRealStats();
  }, []);

  const statCards = [
    { label: "Total Documents", value: stats.documents,     icon: <FileText size={20} />,      path: "/documents",  bg: "bg-blue-500/10",   border: "border-blue-500/20",   text: "text-blue-400" },
    { label: "Flashcard Sets",  value: stats.flashcardSets, icon: <Brain size={20} />,         path: "/flashcards", bg: "bg-purple-500/10", border: "border-purple-500/20", text: "text-purple-400" },
    { label: "Quizzes Taken",   value: stats.quizzes,       icon: <ClipboardList size={20} />, path: "/documents",  bg: "bg-green-500/10",  border: "border-green-500/20",  text: "text-green-400" },
  ];

  return (
    <div className="space-y-8 overflow-y-auto pb-8" style={{ maxHeight: "calc(100vh - 4rem)" }}>
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-gray-400 mt-1">Welcome back! Here's your learning overview.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-5">
        {statCards.map(s => (
          <Link to={s.path} key={s.label}>
            <div className={`p-5 rounded-2xl border ${s.bg} ${s.border} hover:scale-[1.02] transition-transform cursor-pointer`}>
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2 rounded-lg bg-white/10 ${s.text}`}>{s.icon}</div>
                <ChevronRight size={15} className="text-gray-600" />
              </div>
              <div className="text-4xl font-bold mb-1">{s.value}</div>
              <div className="text-sm text-gray-400">{s.label}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-gray-900 border border-white/10 rounded-2xl p-5">
          <h2 className="text-base font-semibold mb-4 flex items-center gap-2 text-gray-200">
            <Clock size={16} className="text-gray-400" /> Recent Activity
          </h2>
          {recentActivity.length === 0 ? (
            <div className="text-center py-8">
              <Clock size={32} className="mx-auto mb-2 text-gray-700" />
              <p className="text-sm text-gray-500">No activity yet.</p>
              <p className="text-xs text-gray-600 mt-1">Start by uploading a document!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentActivity.map((a, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition">
                  <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                    {activityIcon(a.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{a.title}</div>
                    <div className="text-xs text-gray-500">{a.type}</div>
                  </div>
                  <div className="text-xs text-gray-600 flex-shrink-0">{timeAgo(a.time)}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Documents */}
        <div className="bg-gray-900 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold flex items-center gap-2 text-gray-200">
              <FileText size={16} className="text-gray-400" /> Recent Documents
            </h2>
            <Link to="/documents" className="text-xs text-blue-400 hover:text-blue-300 transition">View all →</Link>
          </div>
          {recentDocs.length === 0 ? (
            <div className="text-center py-8">
              <FileText size={32} className="mx-auto mb-2 text-gray-700" />
              <p className="text-sm text-gray-500">No documents uploaded.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentDocs.map(doc => (
                <Link to="/documents" key={doc.id}>
                  <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                      <FileText size={14} className="text-blue-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium truncate">{doc.title}</div>
                      <div className="text-xs text-gray-500">{doc.fileName}</div>
                    </div>
                    <div className="text-xs text-gray-600 flex-shrink-0">
                      {new Date(doc.uploadDate || doc.uploadedAt).toLocaleDateString()}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-base font-semibold text-gray-300 mb-3 flex items-center gap-2">
          <Zap size={16} className="text-yellow-400" /> Quick Actions
        </h2>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Upload Document", icon: <Upload size={20} />,       path: "/documents",  desc: "Add a new PDF" },
            { label: "Flashcards",      icon: <Brain size={20} />,        path: "/flashcards", desc: "Review your sets" },
            { label: "Quiz & Chat",     icon: <ClipboardList size={20} />,path: "/documents",  desc: "Open a document" },
          ].map(a => (
            <Link to={a.path} key={a.label}>
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:scale-[1.02] transition-all text-center">
                <div className="flex justify-center mb-2 text-gray-300">{a.icon}</div>
                <div className="text-xs font-medium text-gray-300">{a.label}</div>
                <div className="text-xs text-gray-600 mt-0.5">{a.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}