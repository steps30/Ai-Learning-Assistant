import { useState, useEffect } from "react";
import { Brain, Trash2, RotateCcw, ChevronRight, ChevronLeft, FileText, Plus, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { getAllFlashcardSets, deleteFlashcardSet } from "../services/api";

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

export default function Flashcards() {
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSet, setSelectedSet] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Fetch from the real backend instead of localStorage
  useEffect(() => {
    const fetchSets = async () => {
      try {
        const res = await getAllFlashcardSets();
        const data = res.data?.data || res.data || [];
        setSets(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load flashcard sets:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSets();
  }, []);

  const handleDeleteSet = async (setId) => {
    if (!confirm("Delete this flashcard set?")) return;
    
    try {
      await deleteFlashcardSet(setId);
      const updated = sets.filter(s => s.id !== setId);
      setSets(updated);
      if (selectedSet?.id === setId) setSelectedSet(null);
    } catch (error) {
      alert("Failed to delete set. Check backend connection.");
    }
  };

  const handleSelectSet = (set) => {
    setSelectedSet(set);
    setCurrentIdx(0);
    setFlipped(false);
  };

  const handlePrev = () => {
    setCurrentIdx(i => Math.max(0, i - 1));
    setFlipped(false);
  };

  // Robustly handle 'cards' or 'flashcards' naming from backend
  const cardList = selectedSet?.cards || selectedSet?.flashcards || [];

  const handleNext = () => {
    setCurrentIdx(i => Math.min(cardList.length - 1, i + 1));
    setFlipped(false);
  };

  const card = cardList[currentIdx];
  const progress = selectedSet && cardList.length > 0 ? Math.round(((currentIdx + 1) / cardList.length) * 100) : 0;

  return (
    <div className="flex gap-5" style={{ height: "calc(100vh - 4rem)" }}>

      {/* ── Left: Sets List ── */}
      <div className="w-72 flex-shrink-0 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Flashcards</h1>
          <span className="text-xs text-gray-500 bg-white/10 px-2 py-1 rounded-lg">{sets.length} sets</span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 size={24} className="animate-spin text-purple-400" />
            </div>
          ) : sets.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
              <Brain size={36} className="mb-3 opacity-25" />
              <p className="text-sm">No flashcard sets yet</p>
              <p className="text-xs mt-1 text-gray-600 mb-5">Go to Documents and generate flashcards from a PDF</p>
              <Link
                to="/documents"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 transition text-sm font-medium"
              >
                <Plus size={14} /> Go to Documents
              </Link>
            </div>
          ) : (
            sets.map(set => {
              const list = set.cards || set.flashcards || [];
              return (
                <div
                  key={set.id}
                  onClick={() => handleSelectSet(set)}
                  className={`group p-3 rounded-xl cursor-pointer border transition ${
                    selectedSet?.id === set.id
                      ? "bg-purple-500/15 border-purple-500/40"
                      : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Brain size={14} className="text-purple-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium truncate">{set.documentTitle || set.document?.title || "Document"}</div>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                        <FileText size={10} />
                        <span>{list.length} cards</span>
                        <span>·</span>
                        <span>{timeAgo(set.createdAt)}</span>
                      </div>
                    </div>
                    <button
                      onClick={e => { e.stopPropagation(); handleDeleteSet(set.id); }}
                      className="opacity-0 group-hover:opacity-100 transition p-1 rounded hover:bg-red-500/20 hover:text-red-400"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ── Right: Card Viewer ── */}
      <div className="flex-1 flex flex-col bg-gray-900 border border-white/10 rounded-2xl overflow-hidden">
        {selectedSet && card ? (
          <div className="flex flex-col h-full p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-5 flex-shrink-0">
              <div>
                <h2 className="font-semibold">{selectedSet.documentTitle || selectedSet.document?.title || "Document"}</h2>
                <p className="text-xs text-gray-500 mt-0.5">{cardList.length} cards total</p>
              </div>
              <button
                onClick={() => { setCurrentIdx(0); setFlipped(false); }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-white/10 hover:bg-white/20 transition"
              >
                <RotateCcw size={12} /> Restart
              </button>
            </div>

            {/* Progress */}
            <div className="flex-shrink-0 mb-5">
              <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                <span>Card {currentIdx + 1} of {cardList.length}</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
              <div className="flex mt-1.5 gap-0.5">
                {cardList.map((_, i) => (
                  <div
                    key={i}
                    onClick={() => { setCurrentIdx(i); setFlipped(false); }}
                    className={`flex-1 h-0.5 rounded-full cursor-pointer transition ${i === currentIdx ? "bg-purple-400" : i < currentIdx ? "bg-purple-600" : "bg-white/10"}`}
                  />
                ))}
              </div>
            </div>

            {/* Flip Card */}
            <div
              onClick={() => setFlipped(f => !f)}
              className="flex-1 cursor-pointer mb-5"
              style={{ perspective: "1200px" }}
            >
              <div
                className="relative w-full h-full transition-transform duration-500"
                style={{ transformStyle: "preserve-3d", transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
              >
                {/* Front */}
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center bg-gray-800 border border-purple-500/30 rounded-2xl p-10 text-center"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <p className="text-xs text-purple-400 uppercase tracking-widest mb-5 font-medium">Question</p>
                  <p className="text-xl font-semibold text-white leading-relaxed">
                    {card.question || card.front}
                  </p>
                  <p className="text-xs text-gray-600 mt-8 hover:text-gray-400 transition">Click to flip</p>
                </div>

                {/* Back */}
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center bg-purple-900/25 border border-purple-400/30 rounded-2xl p-10 text-center"
                  style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                >
                  <p className="text-xs text-purple-400 uppercase tracking-widest mb-5 font-medium">Answer</p>
                  <p className="text-lg text-gray-100 leading-relaxed">
                    {card.answer || card.back}
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between flex-shrink-0">
              <button
                onClick={handlePrev}
                disabled={currentIdx === 0}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={16} /> Previous
              </button>

              <div className="text-xs text-gray-500">
                {flipped ? "Showing answer · click to flip back" : "Showing question · click to reveal answer"}
              </div>

              <button
                onClick={handleNext}
                disabled={currentIdx === cardList.length - 1}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Next <ChevronRight size={16} />
              </button>
            </div>

            {currentIdx === cardList.length - 1 && (
              <div className="mt-4 text-center">
                <p className="text-sm text-green-400 font-medium">🎉 You've reviewed all cards!</p>
                <button
                  onClick={() => { setCurrentIdx(0); setFlipped(false); }}
                  className="mt-2 text-xs text-gray-500 hover:text-white transition flex items-center gap-1.5 mx-auto"
                >
                  <RotateCcw size={11} /> Start over
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-600">
            <Brain size={44} className="mb-3 opacity-20" />
            <p className="text-sm">Select a flashcard set to study</p>
            <p className="text-xs mt-1 text-gray-700">Cards generated from your documents</p>
          </div>
        )}
      </div>
    </div>
  );
}