package com.intern.learning_assistant.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.intern.learning_assistant.dto.ApiResponse;
import com.intern.learning_assistant.dto.ChatRequestDTO;
import com.intern.learning_assistant.dto.ChatResponseDTO;
import com.intern.learning_assistant.dto.ExplainRequestDTO;
import com.intern.learning_assistant.dto.ExplainResponseDTO;
import com.intern.learning_assistant.dto.SummaryDTO;
import com.intern.learning_assistant.service.AIService;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin
public class AIController {

    @Autowired
    private AIService aiService;

    // 💬 Chat
    @PostMapping("/chat")
    public ApiResponse<ChatResponseDTO> chat(@RequestBody ChatRequestDTO request) {

        String answer = aiService.chat(request.getDocumentId(), request.getQuestion());

        ChatResponseDTO response = new ChatResponseDTO();
        response.setAnswer(answer);

        return new ApiResponse<>(true, response);
    }

    // 📄 Summary
    @GetMapping("/summary/{docId}")
    public ApiResponse<SummaryDTO> summary(@PathVariable Long docId) {

        String result = aiService.summarize(docId);

        SummaryDTO dto = new SummaryDTO();
        dto.setSummary(result);

        return new ApiResponse<>(true, dto);
    }

    // 💡 Explain Concept
    @PostMapping("/explain")
    public ApiResponse<ExplainResponseDTO> explain(@RequestBody ExplainRequestDTO request) {

        String result = aiService.explain(request.getDocumentId(), request.getTopic());

        ExplainResponseDTO dto = new ExplainResponseDTO();
        dto.setExplanation(result);

        return new ApiResponse<>(true, dto);
    }
}