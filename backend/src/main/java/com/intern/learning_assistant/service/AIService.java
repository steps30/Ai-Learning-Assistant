package com.intern.learning_assistant.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.intern.learning_assistant.entity.Document;
import com.intern.learning_assistant.repository.DocumentRepository;

@Service
public class AIService {

    @Autowired
    private DocumentRepository documentRepo;

    @Autowired
    private GeminiService gemini;

    private String getContent(Long docId) {
        Document doc = documentRepo.findById(docId)
                .orElseThrow(() -> new RuntimeException("Document not found"));
        return doc.getContent();
    }

    public String chat(Long docId, String question) {
        try {
            String content = documentRepo.findById(docId)
                    .orElseThrow(() -> new RuntimeException("Document not found"))
                    .getContent();

            return gemini.chat(content, question);

        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }

    public String summarize(Long docId) {
        return gemini.summarize(getContent(docId));
    }

    public String explain(Long docId, String topic) {
        return gemini.explain(getContent(docId), topic);
    }
}