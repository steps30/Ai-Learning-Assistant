package com.intern.learning_assistant.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.intern.learning_assistant.dto.ApiResponse;
import com.intern.learning_assistant.dto.QuizDTO;
import com.intern.learning_assistant.entity.Quiz;
import com.intern.learning_assistant.service.QuizService;

import java.util.List;

@RestController
@RequestMapping("/api/quiz")
@CrossOrigin
public class QuizController {

    @Autowired
    private QuizService quizService;

    // Generate quiz — numQuestions defaults to 10 if not provided
    @PostMapping("/generate/{docId}")
    public ApiResponse<List<QuizDTO>> generate(
            @PathVariable Long docId,
            @RequestParam(defaultValue = "10") int numQuestions) throws Exception {
        return new ApiResponse<>(true, quizService.generateQuiz(docId, numQuestions));
    }

    // Get existing quiz questions for a document
    @GetMapping("/{docId}")
    public ApiResponse<List<Quiz>> getByDocument(@PathVariable Long docId) {
        return new ApiResponse<>(true, quizService.getByDocument(docId));
    }
}