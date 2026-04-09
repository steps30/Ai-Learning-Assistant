package com.intern.learning_assistant.dto;

import lombok.Data;

@Data
public class FlashcardDTO {

    private Long id;
    private String question;
    private String answer;
    private boolean isFavorite;
    private Long documentId;
}
