package com.intern.learning_assistant.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class FlashcardSetDTO {
    private Long id;
    private Long documentId;
    private String documentTitle;
    private String documentFileName;
    private int totalCards;
    private LocalDateTime createdAt;
    private List<FlashcardDTO> cards;
}