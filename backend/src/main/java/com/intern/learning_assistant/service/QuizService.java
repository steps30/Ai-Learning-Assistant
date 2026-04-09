package com.intern.learning_assistant.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.intern.learning_assistant.dto.QuizDTO;
import com.intern.learning_assistant.entity.Document;
import com.intern.learning_assistant.entity.Quiz;
import com.intern.learning_assistant.repository.DocumentRepository;
import com.intern.learning_assistant.repository.QuizRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class QuizService {

    @Autowired private GeminiService gemini;
    @Autowired private DocumentRepository documentRepo;
    @Autowired private QuizRepository quizRepo;

    private final ObjectMapper mapper = new ObjectMapper();

    public List<QuizDTO> generateQuiz(Long docId, int numQuestions) throws Exception {
        Document doc = documentRepo.findById(docId)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        String raw = gemini.generateQuiz(doc.getContent(), numQuestions);
        String json = cleanJson(raw);
        List<QuizDTO> dtos = mapper.readValue(json, new TypeReference<>() {});

        List<Quiz> quizzes = dtos.stream().map(dto -> {
            Quiz q = new Quiz();
            q.setQuestion(dto.getQuestion());
            q.setCorrectAnswer(dto.getCorrectAnswer());
            q.setOptions(String.join("|||", dto.getOptions())); // use ||| delimiter to avoid comma issues
            q.setDocument(doc);
            return q;
        }).toList();

        List<Quiz> saved = quizRepo.saveAll(quizzes);

        return saved.stream().map(q -> {
            QuizDTO dto = new QuizDTO();
            dto.setId(q.getId());
            dto.setQuestion(q.getQuestion());
            dto.setCorrectAnswer(q.getCorrectAnswer());
            dto.setOptions(List.of(q.getOptions().split("\\|\\|\\|")));
            dto.setDocumentId(q.getDocument().getId());
            return dto;
        }).toList();
    }

    public List<Quiz> getByDocument(Long docId) {
        return quizRepo.findByDocumentId(docId);
    }

    private String cleanJson(String response) {
        int start = response.indexOf("[");
        int end = response.lastIndexOf("]");
        return (start != -1 && end != -1) ? response.substring(start, end + 1) : response;
    }
}