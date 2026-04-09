package com.intern.learning_assistant.dto;

import lombok.Data;

@Data
public class QuizRequestDTO {
    private Long documentId;
    private int numberOfQuestions;
}
