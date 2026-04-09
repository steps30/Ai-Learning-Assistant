package com.intern.learning_assistant.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class DocumentDTO {

    private Long id;
    private String fileName;
    private LocalDateTime uploadDate;

    private int flashcardCount;
    private int quizCount;
}