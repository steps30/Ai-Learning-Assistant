import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8081/api",
});

// ── Documents ──────────────────────────────────────────
export const uploadDocument = (file, title = "") => {
  const formData = new FormData();
  formData.append("file", file);
  if (title) formData.append("title", title);
  return api.post("/documents/upload", formData);
};

export const getAllDocuments = () => api.get("/documents");

export const getDocument = (id) => api.get(`/documents/${id}`);

// ADDED: Missing export for Documents.jsx
export const deleteDocument = (id) => api.delete(`/documents/${id}`);

// Direct URL for iframe — backend streams LONGBLOB
export const getDocumentFileUrl = (id) =>
  `http://localhost:8081/api/documents/${id}/file`;

// ── AI ─────────────────────────────────────────────────
// Updated key to 'question' to match your ChatTab component logic
export const chatWithAI = (documentId, question) =>
  api.post("/ai/chat", { documentId, question });

export const getSummary = (documentId) =>
  api.get(`/ai/summary/${documentId}`);

export const explainTopic = (documentId, topic) =>
  api.post("/ai/explain", { documentId, topic });

// ── Flashcards ─────────────────────────────────────────
export const generateFlashcards = (documentId) =>
  api.post(`/flashcards/generate/${documentId}`);

export const getAllFlashcardSets = () => api.get("/flashcards/sets");

export const getFlashcardSetsByDocument = (documentId) =>
  api.get(`/flashcards/sets/document/${documentId}`);

export const deleteFlashcardSet = (setId) =>
  api.delete(`/flashcards/sets/${setId}`);

export const toggleFavorite = (flashcardId) =>
  api.patch(`/flashcards/${flashcardId}/favorite`);

// ── Quiz ───────────────────────────────────────────────
export const generateQuiz = (documentId, numQuestions = 10) =>
  api.post(`/quiz/generate/${documentId}`, null, {
    params: { numQuestions }
  });

export const getQuiz = (documentId) => api.get(`/quiz/${documentId}`);

export default api;