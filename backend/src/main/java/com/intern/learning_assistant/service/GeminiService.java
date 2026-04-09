package com.intern.learning_assistant.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    @Value("${gemini.api.key}")
    private String API_KEY;

    private final String BASE_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
    
    private final WebClient webClient = WebClient.create();

    private String callGemini(String prompt) {
        // 1. Safety check for empty PDFs
        if (prompt == null || prompt.trim().isEmpty()) {
            throw new RuntimeException("Error: The extracted document text is empty.");
        }

        try {
            // 2. Bulletproof JSON construction using Maps (No String.format bugs!)
            Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                    Map.of("parts", List.of(
                        Map.of("text", prompt)
                    ))
                )
            );

            // 3. Make the API call
            String response = webClient.post()
                    .uri(BASE_URL + "?key=" + API_KEY)
                    .header("Content-Type", "application/json")
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            // 4. Parse the response
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response);

            return root.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText();

        } catch (WebClientResponseException e) {
            // 5. THIS PRINTS EXACTLY WHY GEMINI REJECTED THE REQUEST
            System.err.println("❌ GEMINI API ERROR! Status Code: " + e.getStatusCode());
            System.err.println("❌ GEMINI ERROR BODY: " + e.getResponseBodyAsString());
            throw new RuntimeException("Gemini API Error: " + e.getStatusCode());
        } catch (Exception e) {
            System.err.println("❌ UNEXPECTED ERROR: " + e.getMessage());
            throw new RuntimeException("An unexpected error occurred", e);
        }
    }

    public String chat(String content, String question) {
        return callGemini("Answer ONLY from this document content:\n" + content + "\n\nQuestion: " + question);
    }

    public String summarize(String content) {
        return callGemini("Summarize this document clearly in bullet points:\n" + content);
    }

    public String explain(String content, String topic) {
        return callGemini("Explain this topic using examples from the document.\nTopic: "
                + topic + "\n\nDocument Content:\n" + content);
    }

    public String generateFlashcards(String content) {
        return callGemini("""
            Generate 10 flashcards from the document content below. Respond ONLY with a JSON array, no markdown, no explanation.
            Format:
            [
              { "question": "...", "answer": "..." }
            ]
            Document:
            """ + content);
    }

    public String generateQuiz(String content, int numQuestions) {
        return callGemini("""
            Generate exactly %d multiple choice questions from the document content below.
            Respond ONLY with a JSON array, no markdown, no explanation.
            Format:
            [
              {
                "question": "...",
                "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
                "correctAnswer": "A. ..."
              }
            ]
            Document:
            """.formatted(numQuestions) + content);
    }
}