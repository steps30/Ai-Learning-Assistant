package com.intern.learning_assistant.dto;

import java.util.List;
import lombok.Data;

@Data
public class QuizDTO {
    private Long id;
    private String question;
    private List<String> options;
    private String correctAnswer;
    private String userAnswer;
    private Long documentId;
}