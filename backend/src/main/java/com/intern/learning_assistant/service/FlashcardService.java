package com.intern.learning_assistant.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.intern.learning_assistant.dto.FlashcardDTO;
import com.intern.learning_assistant.dto.FlashcardSetDTO;
import com.intern.learning_assistant.entity.Document;
import com.intern.learning_assistant.entity.Flashcard;
import com.intern.learning_assistant.entity.FlashcardSet;
import com.intern.learning_assistant.repository.DocumentRepository;
import com.intern.learning_assistant.repository.FlashcardRepository;
import com.intern.learning_assistant.repository.FlashcardSetRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FlashcardService {

    @Autowired private GeminiService gemini;
    @Autowired private DocumentRepository documentRepo;
    @Autowired private FlashcardRepository flashcardRepo;
    @Autowired private FlashcardSetRepository setRepo;

    private final ObjectMapper mapper = new ObjectMapper();

    public FlashcardSetDTO generateFlashcards(Long docId) throws Exception {
        Document doc = documentRepo.findById(docId)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        String raw = gemini.generateFlashcards(doc.getContent());
        String json = cleanJson(raw);
        List<FlashcardDTO> dtos = mapper.readValue(json, new TypeReference<>() {});

        FlashcardSet set = new FlashcardSet();
        set.setDocument(doc);
        set.setCreatedAt(LocalDateTime.now());
        FlashcardSet savedSet = setRepo.save(set);

        List<Flashcard> flashcards = dtos.stream().map(dto -> {
            Flashcard f = new Flashcard();
            f.setQuestion(dto.getQuestion());
            f.setAnswer(dto.getAnswer());
            f.setDocument(doc);
            f.setFlashcardSet(savedSet);
            return f;
        }).toList();

        List<Flashcard> saved = flashcardRepo.saveAll(flashcards);
        return toSetDTO(savedSet, doc, saved);
    }

    // All sets across all documents, newest first
    public List<FlashcardSetDTO> getAllSets() {
        return setRepo.findAllByOrderByCreatedAtDesc().stream()
                .map(set -> {
                    List<Flashcard> cards = flashcardRepo.findByFlashcardSetId(set.getId());
                    return toSetDTO(set, set.getDocument(), cards);
                }).toList();
    }

    // Sets for a specific document
    public List<FlashcardSetDTO> getSetsByDocument(Long docId) {
        return setRepo.findByDocumentIdOrderByCreatedAtDesc(docId).stream()
                .map(set -> {
                    List<Flashcard> cards = flashcardRepo.findByFlashcardSetId(set.getId());
                    return toSetDTO(set, set.getDocument(), cards);
                }).toList();
    }

    public FlashcardDTO toggleFavorite(Long flashcardId) {
        Flashcard f = flashcardRepo.findById(flashcardId)
                .orElseThrow(() -> new RuntimeException("Flashcard not found"));
        f.setFavorite(!f.isFavorite());
        Flashcard saved = flashcardRepo.save(f);
        return toDTO(saved);
    }

    public void deleteSet(Long setId) {
        setRepo.deleteById(setId);
    }

    // Legacy — keep for backward compat
    public List<Flashcard> getByDocument(Long docId) {
        return flashcardRepo.findByDocumentId(docId);
    }

    private FlashcardSetDTO toSetDTO(FlashcardSet set, Document doc, List<Flashcard> cards) {
        FlashcardSetDTO dto = new FlashcardSetDTO();
        dto.setId(set.getId());
        dto.setDocumentId(doc.getId());
        dto.setDocumentTitle(doc.getTitle() != null ? doc.getTitle() : doc.getFileName());
        dto.setDocumentFileName(doc.getFileName());
        dto.setTotalCards(cards.size());
        dto.setCreatedAt(set.getCreatedAt());
        dto.setCards(cards.stream().map(this::toDTO).toList());
        return dto;
    }

    private FlashcardDTO toDTO(Flashcard f) {
        FlashcardDTO dto = new FlashcardDTO();
        dto.setId(f.getId());
        dto.setQuestion(f.getQuestion());
        dto.setAnswer(f.getAnswer());
        dto.setFavorite(f.isFavorite());
        dto.setDocumentId(f.getDocument() != null ? f.getDocument().getId() : null);
        return dto;
    }

    private String cleanJson(String response) {
        int start = response.indexOf("[");
        int end = response.lastIndexOf("]");
        return (start != -1 && end != -1) ? response.substring(start, end + 1) : response;
    }
}