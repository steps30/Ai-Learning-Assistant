import { useState, useEffect, useRef, useCallback } from "react";
import {
  uploadDocument, getAllDocuments, getDocumentFileUrl,
  chatWithAI, getSummary, explainTopic,
  generateFlashcards, getFlashcardSetsByDocument, deleteFlashcardSet, toggleFavorite,
  generateQuiz, deleteDocument,
} from "../services/api";
import {
  Upload, FileText, ExternalLink, X, Plus, Trash2, Eye,
  Calendar, HardDrive, MessageCircle, BookOpen, Lightbulb,
  Brain, ClipboardList, Send, Bot, User, RotateCcw,
  ChevronRight, ChevronLeft, CheckCircle2, XCircle, Trophy,
  AlertCircle, Loader2, RefreshCw, Heart, HeartOff, Star,
} from "lucide-react";

// ─── Helpers ──────────────────────────────────────────────────

function formatSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function fmt(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString() + " " + d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function logActivity(title, type) {
  const activity = JSON.parse(localStorage.getItem("recentActivity") || "[]");
  activity.unshift({ title, type, time: new Date().toISOString() });
  localStorage.setItem("recentActivity", JSON.stringify(activity.slice(0, 30)));
}

// ─── PDF Tab ──────────────────────────────────────────────────

function PDFTab({ doc }) {
  const url = getDocumentFileUrl(doc.id);
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 flex-shrink-0">
        <p className="text-xs text-gray-400 truncate">{doc.fileName}</p>
        <a href={url} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-white/10 hover:bg-white/20 transition ml-3 flex-shrink-0">
          <ExternalLink size={12} /> Open in new tab
        </a>
      </div>
      {/* ── Fixed: PDF now renders inside an iframe instead of a button ── */}
      <div className="flex-1 w-full bg-gray-900/50">
        <iframe 
          src={url} 
          className="w-full h-full border-none"
          title="PDF Viewer"
        />
      </div>
    </div>
  );
}

// ─── Chat Tab ─────────────────────────────────────────────────

function ChatTab({ doc }) {
  const storageKey = `chat_${doc.id}`;
  const [messages, setMessages] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) || "[]"); } catch { return []; }
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const saveMessages = (msgs) => {
    setMessages(msgs);
    localStorage.setItem(storageKey, JSON.stringify(msgs));
  };

  const handleSend = async () => {
    const question = input.trim();
    if (!question || loading) return;
    const now = new Date().toISOString();
    const newMsgs = [...messages, { role: "user", content: question, time: now }];
    saveMessages(newMsgs);
    setInput("");
    setLoading(true);
    try {
      const res = await chatWithAI(Number(doc.id), question);
      const answer = res.data?.data?.answer || res.data?.answer || "No response.";
      saveMessages([...newMsgs, { role: "ai", content: answer, time: new Date().toISOString() }]);
      logActivity(doc.title, "AI Chat");
    } catch {
      saveMessages([...newMsgs, { role: "ai", content: "❌ Failed. Check backend.", time: new Date().toISOString() }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-600">
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-3">
              <MessageCircle size={24} className="text-blue-400" />
            </div>
            <p className="text-sm">Ask anything about <span className="text-white">{doc.title}</span></p>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 ${msg.role === "user" ? "bg-blue-500/20 text-blue-400" : "bg-purple-500/20 text-purple-400"}`}>
                  {msg.role === "user" ? <User size={13} /> : <Bot size={13} />}
                </div>
                <div className={`max-w-[75%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${msg.role === "user" ? "bg-blue-500 text-white rounded-tr-sm" : "bg-gray-800 text-gray-100 rounded-tl-sm"}`}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  <p className={`text-xs mt-1 ${msg.role === "user" ? "text-blue-200" : "text-gray-500"}`}>
                    {new Date(msg.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center flex-shrink-0">
                  <Bot size={13} />
                </div>
                <div className="px-4 py-3 bg-gray-800 rounded-2xl flex items-center gap-1.5">
                  {[0,1,2].map(n => <span key={n} className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: `${n*0.15}s` }} />)}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </>
        )}
      </div>
      <div className="flex-shrink-0 p-3 border-t border-white/10">
        <div className="flex gap-2 p-2.5 bg-gray-800 border border-white/10 rounded-xl">
          <textarea value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder="Ask anything about this document..." rows={1}
            className="flex-1 bg-transparent outline-none text-sm resize-none leading-6 max-h-28" />
          <button onClick={handleSend} disabled={loading || !input.trim()}
            className="self-end p-2 rounded-lg bg-blue-500 hover:bg-blue-600 transition disabled:opacity-40">
            <Send size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Summary Tab ──────────────────────────────────────────────

function SummaryTab({ doc }) {
  const key = `summary_${doc.id}`;
  const [summary, setSummary] = useState(() => localStorage.getItem(key) || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchSummary = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const res = await getSummary(doc.id);
      const text = res.data?.data?.summary || res.data?.summary || "";
      if (!text) throw new Error("empty");
      setSummary(text);
      localStorage.setItem(key, text);
      logActivity(doc.title, "Summary viewed");
    } catch { setError("Failed to fetch summary. Check backend."); }
    finally { setLoading(false); }
  }, [doc.id]);

  useEffect(() => { if (!summary) fetchSummary(); }, [doc.id]);

  return (
    <div className="flex flex-col h-full p-5 overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2"><BookOpen size={15} className="text-yellow-400" /><h3 className="font-semibold text-sm">AI Summary</h3></div>
        <button onClick={fetchSummary} disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-white/10 hover:bg-white/20 transition disabled:opacity-40">
          <RefreshCw size={12} className={loading ? "animate-spin" : ""} /> {loading ? "Generating..." : "Regenerate"}
        </button>
      </div>
      {loading && !summary ? (
        <div className="flex flex-col items-center justify-center flex-1 text-gray-500">
          <Loader2 size={28} className="animate-spin mb-3 text-yellow-400" /><p className="text-sm">Generating summary...</p>
        </div>
      ) : error ? (
        <div className="flex items-start gap-2 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400">
          <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />{error}
        </div>
      ) : summary ? (
        <div className="bg-gray-800 border border-white/10 rounded-xl p-5 text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">{summary}</div>
      ) : null}
    </div>
  );
}

// ─── Explain Tab ──────────────────────────────────────────────

function ExplainTab({ doc }) {
  const [topic, setTopic] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleExplain = async () => {
    if (!topic.trim()) return;
    setLoading(true); setError(""); setResult("");
    try {
      const res = await explainTopic(doc.id, topic.trim());
      const text = res.data?.data?.explanation || res.data?.explanation || "";
      if (!text) throw new Error("empty");
      setResult(text);
      logActivity(doc.title, "Topic explained");
    } catch { setError("Failed. Check backend."); }
    finally { setLoading(false); }
  };

  return (
    <div className="flex flex-col h-full p-5 overflow-y-auto space-y-4">
      <div className="flex items-center gap-2"><Lightbulb size={15} className="text-orange-400" /><h3 className="font-semibold text-sm">Explain a Topic</h3></div>
      <div className="flex gap-2">
        <input value={topic} onChange={e => setTopic(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") handleExplain(); }}
          placeholder="e.g. Mitochondria, Newton's 2nd law, OSPF..."
          className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 outline-none focus:border-orange-400 text-sm transition" />
        <button onClick={handleExplain} disabled={loading || !topic.trim()}
          className="px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 transition text-sm font-medium disabled:opacity-40 flex-shrink-0">
          {loading ? <Loader2 size={15} className="animate-spin" /> : "Explain"}
        </button>
      </div>
      {error && <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400"><AlertCircle size={13} />{error}</div>}
      {result ? (
        <div className="bg-gray-800 border border-orange-500/20 rounded-xl p-5 text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
          <p className="text-xs text-orange-400 font-medium mb-2 uppercase tracking-wide">Explanation</p>
          {result}
        </div>
      ) : !loading && !error && (
        <div className="flex flex-col items-center justify-center flex-1 text-center text-gray-600">
          <Lightbulb size={32} className="mb-3 opacity-20" />
          <p className="text-sm">Enter a topic to get an AI explanation</p>
        </div>
      )}
    </div>
  );
}

// ─── Flashcards Tab ───────────────────────────────────────────

function FlashcardsTab({ doc }) {
  const [sets, setSets] = useState([]);
  const [loadingSets, setLoadingSets] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [openSet, setOpenSet] = useState(null); // full flip view
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const fetchSets = useCallback(async () => {
    setLoadingSets(true);
    try {
      const res = await getFlashcardSetsByDocument(doc.id);
      setSets(res.data?.data || []);
    } catch { setSets([]); }
    finally { setLoadingSets(false); }
  }, [doc.id]);

  useEffect(() => { fetchSets(); }, [doc.id]);

  const handleGenerate = async () => {
    setGenerating(true); setError("");
    try {
      const res = await generateFlashcards(doc.id);
      const newSet = res.data?.data;
      if (!newSet) throw new Error("empty");
      setSets(prev => [newSet, ...prev]);
      logActivity(doc.title, "Flashcards generated");
    } catch { setError("Failed to generate. Check backend."); }
    finally { setGenerating(false); }
  };

  const handleDeleteSet = async (setId, e) => {
    e.stopPropagation();
    if (!confirm("Delete this flashcard set?")) return;
    try {
      await deleteFlashcardSet(setId);
      setSets(prev => prev.filter(s => s.id !== setId));
      if (openSet?.id === setId) setOpenSet(null);
    } catch { alert("Failed to delete."); }
  };

  const handleToggleFavorite = async (cardId, e) => {
    e.stopPropagation();
    try {
      const res = await toggleFavorite(cardId);
      const updated = res.data?.data;
      setSets(prev => prev.map(s => ({
        ...s,
        cards: s.cards?.map(c => c.id === cardId ? { ...c, favorite: updated.favorite } : c)
      })));
      if (openSet) {
        setOpenSet(prev => ({
          ...prev,
          cards: prev.cards?.map(c => c.id === cardId ? { ...c, favorite: updated.favorite } : c)
        }));
      }
    } catch { /* silent */ }
  };

  const openFullView = (set) => {
    setOpenSet(set);
    setCardIdx(0);
    setFlipped(false);
  };

  // ── Full flip view overlay
  if (openSet) {
    const card = openSet.cards?.[cardIdx];
    const progress = Math.round(((cardIdx + 1) / openSet.cards.length) * 100);
    return (
      <div className="flex flex-col h-full p-5">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => setOpenSet(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition"><ChevronLeft size={14} /></button>
          <div>
            <p className="text-sm font-semibold">{doc.title}</p>
            <p className="text-xs text-gray-500">Set #{openSet.id} · {openSet.cards?.length} cards · {fmt(openSet.createdAt)}</p>
          </div>
        </div>
        <div className="flex gap-0.5 mb-4 flex-shrink-0">
          {openSet.cards.map((_, i) => (
            <div key={i} onClick={() => { setCardIdx(i); setFlipped(false); }}
              className={`flex-1 h-1 rounded-full cursor-pointer ${i === cardIdx ? "bg-purple-400" : i < cardIdx ? "bg-purple-600" : "bg-white/10"}`} />
          ))}
        </div>
        <div onClick={() => setFlipped(f => !f)} className="flex-1 cursor-pointer mb-4" style={{ perspective: "1200px" }}>
          <div className="relative w-full h-full transition-transform duration-500"
            style={{ transformStyle: "preserve-3d", transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}>
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-800 border border-purple-500/30 rounded-2xl p-8 text-center"
              style={{ backfaceVisibility: "hidden" }}>
              <p className="text-xs text-purple-400 uppercase tracking-widest mb-4">Question</p>
              <p className="text-lg font-semibold text-white leading-relaxed">{card?.question}</p>
              <p className="text-xs text-gray-600 mt-6">Click to flip</p>
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-purple-900/25 border border-purple-400/30 rounded-2xl p-8 text-center"
              style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
              <p className="text-xs text-purple-400 uppercase tracking-widest mb-4">Answer</p>
              <p className="text-base text-gray-100 leading-relaxed">{card?.answer}</p>
              <button onClick={(e) => handleToggleFavorite(card.id, e)}
                className={`mt-4 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition ${card?.favorite ? "bg-yellow-500/20 text-yellow-400" : "bg-white/10 text-gray-400 hover:text-yellow-400"}`}>
                <Star size={12} fill={card?.favorite ? "currentColor" : "none"} />
                {card?.favorite ? "Favorited" : "Add to favorites"}
              </button>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between flex-shrink-0">
          <button onClick={() => { setCardIdx(i => Math.max(0, i - 1)); setFlipped(false); }} disabled={cardIdx === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition text-sm disabled:opacity-30">
            <ChevronLeft size={15} /> Prev
          </button>
          <span className="text-xs text-gray-500">{cardIdx + 1} / {openSet.cards.length}</span>
          <button onClick={() => { setCardIdx(i => Math.min(openSet.cards.length - 1, i + 1)); setFlipped(false); }} disabled={cardIdx === openSet.cards.length - 1}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition text-sm disabled:opacity-30">
            Next <ChevronRight size={15} />
          </button>
        </div>
      </div>
    );
  }

  // ── Set list view (small cards)
  return (
    <div className="flex flex-col h-full p-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2"><Brain size={15} className="text-purple-400" /><h3 className="font-semibold text-sm">Flashcard Sets</h3></div>
        <button onClick={handleGenerate} disabled={generating}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-purple-500 hover:bg-purple-600 transition disabled:opacity-40 font-medium">
          {generating ? <><Loader2 size={12} className="animate-spin" /> Generating...</> : <><Plus size={12} /> Generate New Set</>}
        </button>
      </div>
      {error && <div className="mb-3 flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400"><AlertCircle size={13} />{error}</div>}
      {loadingSets ? (
        <div className="flex items-center justify-center flex-1"><Loader2 size={24} className="animate-spin text-purple-400" /></div>
      ) : sets.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 text-center text-gray-600">
          <Brain size={36} className="mb-3 opacity-20" />
          <p className="text-sm">No flashcard sets yet</p>
          <p className="text-xs mt-1 text-gray-700">Click "Generate New Set" to create AI flashcards</p>
        </div>
      ) : (
        <div className="space-y-2">
          {sets.map((set, idx) => {
            const favCount = set.cards?.filter(c => c.favorite).length || 0;
            return (
              <div key={set.id} onClick={() => openFullView(set)}
                className="group p-3.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-purple-500/30 cursor-pointer transition">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Brain size={15} className="text-purple-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white truncate">{doc.title}</div>
                      <div className="text-xs text-gray-500 mt-0.5">Set #{sets.length - idx} · {set.totalCards} cards</div>
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-600">
                        <span className="flex items-center gap-1"><Calendar size={10} />{fmt(set.createdAt)}</span>
                        {favCount > 0 && <span className="flex items-center gap-1 text-yellow-500/80"><Star size={10} fill="currentColor" />{favCount} fav</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className="text-xs text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-md">{set.totalCards} cards</span>
                    <button onClick={(e) => handleDeleteSet(set.id, e)}
                      className="opacity-0 group-hover:opacity-100 transition p-1 rounded hover:bg-red-500/20 hover:text-red-400">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Quiz Tab ─────────────────────────────────────────────────

function QuizTab({ doc }) {
  const [step, setStep] = useState("config");
  const [numQuestions, setNumQuestions] = useState(10);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [liveAnswers, setLiveAnswers] = useState({});

  const handleStart = async () => {
    setLoading(true); setError("");
    try {
      const res = await generateQuiz(Number(doc.id), numQuestions);
      const qs = res.data?.data || res.data || [];
      if (!Array.isArray(qs) || !qs.length) throw new Error("empty");
      setQuestions(qs);
      setCurrent(0); setSelected(null); setRevealed(false); setLiveAnswers({});
      setStep("quiz");
      logActivity(doc.title, "Quiz started");
    } catch { setError("Failed to generate quiz. Check backend connection."); }
    finally { setLoading(false); }
  };

  const q = questions[current];

  const getOptionStyle = (opt) => {
    const base = "w-full text-left px-4 py-3 rounded-xl border text-sm transition-all duration-200 ";
    if (!revealed) {
      return base + (selected === opt
        ? "border-blue-400 bg-blue-500/20 text-white ring-1 ring-blue-400/40"
        : "border-white/10 hover:border-blue-400/50 hover:bg-white/5 text-gray-300 cursor-pointer");
    }
    if (opt === q?.correctAnswer) return base + "border-green-400 bg-green-500/15 text-green-300";
    if (opt === selected) return base + "border-red-400 bg-red-500/15 text-red-300";
    return base + "border-white/5 opacity-35 cursor-default";
  };

  const handleNext = () => {
    const finalAnswers = { ...liveAnswers, [current]: selected };
    if (current === questions.length - 1) {
      const correct = questions.filter((q, i) => finalAnswers[i] === q.correctAnswer).length;
      const history = JSON.parse(localStorage.getItem("quizHistory") || "[]");
      history.unshift({ id: Date.now().toString(), documentTitle: doc.title, total: questions.length, correct, score: Math.round((correct / questions.length) * 100), completedAt: new Date().toISOString() });
      localStorage.setItem("quizHistory", JSON.stringify(history.slice(0, 50)));
      logActivity(doc.title, "Quiz completed");
      setLiveAnswers(finalAnswers);
      setStep("results");
    } else {
      setLiveAnswers(finalAnswers);
      setCurrent(i => i + 1);
      setSelected(null);
      setRevealed(false);
    }
  };

  if (step === "config") return (
    <div className="flex flex-col items-center justify-center h-full p-5">
      <div className="w-14 h-14 rounded-2xl bg-green-500/20 flex items-center justify-center mb-4">
        <ClipboardList size={24} className="text-green-400" />
      </div>
      <h3 className="text-lg font-bold mb-1">Quiz Generator</h3>
      <p className="text-xs text-gray-400 mb-6 text-center">AI questions based on <span className="text-white">{doc.title}</span></p>
      <div className="w-full max-w-sm space-y-5 bg-gray-800 border border-white/10 rounded-2xl p-5">
        <div>
          <label className="block text-sm text-gray-400 mb-2">Questions: <span className="text-white font-semibold">{numQuestions}</span></label>
          <input type="range" min={5} max={20} step={1} value={numQuestions} onChange={e => setNumQuestions(Number(e.target.value))} className="w-full accent-green-500" />
          <div className="flex justify-between text-xs text-gray-600 mt-1"><span>5</span><span>10</span><span>15</span><span>20</span></div>
        </div>
        {error && <div className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-3"><AlertCircle size={13} />{error}</div>}
        <button onClick={handleStart} disabled={loading}
          className="w-full py-2.5 rounded-xl bg-green-500 hover:bg-green-600 transition font-medium text-sm disabled:opacity-40">
          {loading ? <span className="flex items-center justify-center gap-2"><Loader2 size={14} className="animate-spin" />Generating...</span> : "Start Quiz →"}
        </button>
      </div>
    </div>
  );

  if (step === "quiz") return (
    <div className="flex flex-col h-full p-4 overflow-y-auto">
      <div className="mb-4 flex-shrink-0">
        <div className="flex justify-between text-xs text-gray-400 mb-1.5">
          <span>Q {current + 1} / {questions.length}</span>
          <span>{Math.round((current / questions.length) * 100)}% done</span>
        </div>
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${(current / questions.length) * 100}%` }} />
        </div>
        <div className="flex mt-1 gap-0.5">
          {questions.map((_, i) => (
            <div key={i} className={`flex-1 h-0.5 rounded-full ${i < current ? (liveAnswers[i] === questions[i].correctAnswer ? "bg-green-500" : "bg-red-500") : i === current ? "bg-blue-400" : "bg-white/10"}`} />
          ))}
        </div>
      </div>
      <div className="bg-gray-800 border border-white/10 rounded-2xl p-5 mb-4">
        <h2 className="text-base font-semibold leading-relaxed mb-5">{q?.question}</h2>
        <div className="space-y-2.5">
          {q?.options?.map((opt, i) => (
            <button key={i} onClick={() => !revealed && setSelected(opt)} className={getOptionStyle(opt)}>
              <span className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs font-bold mr-2.5 ${
                !revealed ? (selected === opt ? "bg-blue-500 text-white" : "bg-white/10 text-gray-400") :
                opt === q.correctAnswer ? "bg-green-500 text-white" :
                opt === selected ? "bg-red-500 text-white" : "bg-white/10 text-gray-500"
              }`}>{String.fromCharCode(65 + i)}</span>
              {opt}
              {revealed && opt === q.correctAnswer && <CheckCircle2 size={14} className="inline ml-2 text-green-400" />}
              {revealed && opt === selected && opt !== q.correctAnswer && <XCircle size={14} className="inline ml-2 text-red-400" />}
            </button>
          ))}
        </div>
        {revealed && q?.explanation && (
          <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl text-sm text-blue-200">
            <span className="font-semibold text-blue-400">Explanation: </span>{q.explanation}
          </div>
        )}
      </div>
      <div className="flex-shrink-0">
        {!revealed ? (
          <button onClick={() => { if (selected) { setRevealed(true); setLiveAnswers(p => ({...p, [current]: selected})); } }}
            disabled={!selected}
            className="w-full py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 transition font-medium text-sm disabled:opacity-30">
            Check Answer
          </button>
        ) : (
          <button onClick={handleNext}
            className="w-full py-2.5 rounded-xl bg-green-500 hover:bg-green-600 transition font-medium text-sm flex items-center justify-center gap-2">
            {current === questions.length - 1 ? "See Results" : "Next"} <ChevronRight size={14} />
          </button>
        )}
      </div>
    </div>
  );

  if (step === "results") {
    const correct = questions.filter((q, i) => liveAnswers[i] === q.correctAnswer).length;
    const score = Math.round((correct / questions.length) * 100);
    const grade = score >= 75 ? "🎉 Excellent!" : score >= 50 ? "👍 Good Effort" : "📚 Keep Studying";
    const gradeColor = score >= 75 ? "text-green-400" : score >= 50 ? "text-yellow-400" : "text-red-400";
    return (
      <div className="flex flex-col h-full overflow-y-auto p-4">
        <div className="bg-gray-800 border border-white/10 rounded-2xl p-5 text-center mb-4">
          <Trophy size={28} className="mx-auto mb-2 text-yellow-400" />
          <h3 className="text-xl font-bold mb-1">Quiz Complete!</h3>
          <p className={`text-sm font-semibold mb-3 ${gradeColor}`}>{grade}</p>
          <div className="text-5xl font-bold mb-1">{score}<span className="text-xl text-gray-500">%</span></div>
          <div className="flex justify-center gap-6 text-sm mt-4">
            <div><div className="text-xl font-bold text-green-400">{correct}</div><div className="text-xs text-gray-500">Correct</div></div>
            <div><div className="text-xl font-bold text-red-400">{questions.length - correct}</div><div className="text-xs text-gray-500">Wrong</div></div>
            <div><div className="text-xl font-bold text-gray-300">{questions.length}</div><div className="text-xs text-gray-500">Total</div></div>
          </div>
        </div>
        <div className="space-y-2.5 mb-4">
          {questions.map((q, i) => {
            const isRight = liveAnswers[i] === q.correctAnswer;
            return (
              <div key={i} className={`p-4 rounded-xl border text-sm ${isRight ? "bg-green-500/5 border-green-500/20" : "bg-red-500/5 border-red-500/20"}`}>
                <div className="flex items-start gap-2 mb-2">
                  {isRight ? <CheckCircle2 size={14} className="text-green-400 flex-shrink-0 mt-0.5" /> : <XCircle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />}
                  <p className="font-medium leading-snug">{q.question}</p>
                </div>
                {!isRight && <p className="ml-5 text-xs text-red-400 mb-1">Your answer: {liveAnswers[i] || "Not answered"}</p>}
                <p className="ml-5 text-xs text-green-400">Correct: {q.correctAnswer}</p>
                {q.explanation && <p className="ml-5 mt-1.5 text-xs text-gray-500 bg-white/5 rounded-lg p-2 leading-relaxed">{q.explanation}</p>}
              </div>
            );
          })}
        </div>
        <button onClick={() => { setStep("config"); setQuestions([]); }}
          className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 transition font-medium text-sm flex items-center justify-center gap-2">
          <RotateCcw size={13} /> Take Another Quiz
        </button>
      </div>
    );
  }
  return null;
}

// ─── Upload Modal ─────────────────────────────────────────────

function UploadModal({ onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleUpload = async () => {
    if (!file) return alert("Select a PDF file");
    if (!title.trim()) return alert("Enter a document title");
    setUploading(true);
    try {
      const res = await uploadDocument(file, title.trim());
      onSuccess(res.data?.data || res.data);
    } catch { alert("Upload failed. Check backend."); }
    finally { setUploading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold">Upload Document</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 transition text-gray-400 hover:text-white"><X size={17} /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Document Title *</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Chapter 3 — Cell Biology"
              className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/10 outline-none focus:border-blue-500 text-sm transition" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">PDF File *</label>
            <div onDragOver={e => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f?.type === "application/pdf") setFile(f); }}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition ${dragOver ? "border-blue-400 bg-blue-500/10" : file ? "border-green-500/50 bg-green-500/5" : "border-white/20 hover:border-blue-500/50"}`}>
              <input ref={fileInputRef} type="file" accept=".pdf" className="hidden" onChange={e => setFile(e.target.files[0])} />
              <Upload size={20} className={`mx-auto mb-2 ${file ? "text-green-400" : "text-gray-500"}`} />
              {file ? <><p className="text-sm text-green-400 font-medium">{file.name}</p><p className="text-xs text-gray-500 mt-0.5">{formatSize(file.size)}</p></>
                : <><p className="text-sm text-gray-400">Drop PDF here or click to browse</p><p className="text-xs text-gray-600 mt-1">PDF only</p></>}
            </div>
          </div>
          <button onClick={handleUpload} disabled={uploading}
            className="w-full py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 transition font-medium text-sm disabled:opacity-50">
            {uploading ? "Uploading..." : "Upload Document"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────

const TABS = [
  { id: "pdf",        label: "PDF View",   icon: <Eye size={13} /> },
  { id: "chat",       label: "Chat",       icon: <MessageCircle size={13} /> },
  { id: "summary",    label: "Summary",    icon: <BookOpen size={13} /> },
  { id: "explain",    label: "Explain",    icon: <Lightbulb size={13} /> },
  { id: "flashcards", label: "Flashcards", icon: <Brain size={13} /> },
  { id: "quiz",       label: "Quiz",       icon: <ClipboardList size={13} /> },
];

export default function Documents() {
  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [activeTab, setActiveTab] = useState("pdf");
  const [showModal, setShowModal] = useState(false);

  // Load from real backend, fallback to localStorage
  useEffect(() => {
    (async () => {
      try {
        const res = await getAllDocuments();
        const docs = res.data?.data || [];
        setDocuments(docs);
      } catch (err) {
  console.error("Backend error:", err);
} finally {
        setLoadingDocs(false);
      }
    })();
  }, []);

  const handleSelect = (doc) => {
    setSelectedDoc(doc);
    setActiveTab("pdf");
    logActivity(doc.title || doc.fileName, "Document viewed");
  };

  const handleUploadSuccess = (doc) => {
  setDocuments(prev => [doc, ...prev]);
  setShowModal(false);
  setSelectedDoc(doc);
  setActiveTab("pdf");
};

  const handleDelete = async (docId) => {
  if (!confirm("Remove this document?")) return;

  try {
    await deleteDocument(docId);

    // update UI immediately
    setDocuments(prev => prev.filter(d => d.id !== docId));

    if (selectedDoc?.id === docId) {
      setSelectedDoc(null);
    }

  } catch (err) {
    console.error(err);
    alert("Failed to delete. Check backend.");
  }
};

  return (
    <div className="flex gap-5" style={{ height: "calc(100vh - 4rem)" }}>

      {/* ── Left: List ── */}
      <div className="w-72 flex-shrink-0 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Documents</h1>
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 transition px-3 py-1.5 rounded-lg text-sm font-medium">
            <Plus size={13} /> Upload
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {loadingDocs ? (
            <div className="flex items-center justify-center h-full"><Loader2 size={22} className="animate-spin text-gray-500" /></div>
          ) : documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
              <FileText size={36} className="mb-3 opacity-20" />
              <p className="text-sm">No documents yet</p>
              <p className="text-xs mt-1 text-gray-600">Upload a PDF to get started</p>
            </div>
          ) : (
            documents.map(doc => (
              <div key={doc.id} onClick={() => handleSelect(doc)}
                className={`group p-3 rounded-xl cursor-pointer border transition ${
                  selectedDoc?.id === doc.id ? "bg-blue-500/15 border-blue-500/40" : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                }`}>
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <FileText size={14} className="text-blue-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{doc.title || doc.fileName}</div>
                    <div className="text-xs text-gray-500 truncate mt-0.5">{doc.fileName}</div>
                    <div className="flex items-center gap-2 mt-1 text-xs text-gray-600">
                      <Calendar size={9} />
                      {new Date(doc.uploadDate || doc.uploadedAt).toLocaleDateString()}
                      {doc.fileSize && <><HardDrive size={9} />{formatSize(doc.fileSize)}</>}
                    </div>
                  </div>
                  <button onClick={e => { e.stopPropagation(); handleDelete(doc.id); }}
                    className="opacity-0 group-hover:opacity-100 transition p-1 rounded hover:bg-red-500/20 hover:text-red-400">
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ── Right: Panel ── */}
      <div className="flex-1 flex flex-col bg-gray-900 border border-white/10 rounded-2xl overflow-hidden min-w-0">
        {selectedDoc ? (
          <>
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 flex-shrink-0">
              <div className="min-w-0">
                <h2 className="font-semibold text-sm truncate">{selectedDoc.title || selectedDoc.fileName}</h2>
                <p className="text-xs text-gray-500 truncate">{selectedDoc.fileName}</p>
              </div>
              <button onClick={() => setSelectedDoc(null)} className="ml-3 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition flex-shrink-0">
                <X size={13} />
              </button>
            </div>
            <div className="flex border-b border-white/10 px-2 flex-shrink-0 overflow-x-auto">
              {TABS.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 transition whitespace-nowrap ${
                    activeTab === tab.id ? "border-blue-400 text-white" : "border-transparent text-gray-500 hover:text-gray-300"
                  }`}>
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-hidden">
              {activeTab === "pdf"        && <PDFTab        key={selectedDoc.id} doc={selectedDoc} />}
              {activeTab === "chat"       && <ChatTab       key={selectedDoc.id} doc={selectedDoc} />}
              {activeTab === "summary"    && <SummaryTab    key={selectedDoc.id} doc={selectedDoc} />}
              {activeTab === "explain"    && <ExplainTab    key={selectedDoc.id} doc={selectedDoc} />}
              {activeTab === "flashcards" && <FlashcardsTab key={selectedDoc.id} doc={selectedDoc} />}
              {activeTab === "quiz"       && <QuizTab       key={selectedDoc.id} doc={selectedDoc} />}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-600">
            <Eye size={44} className="mb-3 opacity-20" />
            <p className="text-sm">Select a document to get started</p>
            <p className="text-xs mt-1 text-gray-700">Chat · Summary · Explain · Flashcards · Quiz</p>
          </div>
        )}
      </div>

      {showModal && <UploadModal onClose={() => setShowModal(false)} onSuccess={handleUploadSuccess} />}
    </div>
  );
}