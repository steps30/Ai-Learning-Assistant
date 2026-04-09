package com.intern.learning_assistant.dto;

import lombok.Data;
import java.util.List;

@Data
public class QuizResultDTO {

    private int totalQuestions;
    private int correct;
    private int incorrect;
    private double score;

    private List<QuizDTO> questions;
}
