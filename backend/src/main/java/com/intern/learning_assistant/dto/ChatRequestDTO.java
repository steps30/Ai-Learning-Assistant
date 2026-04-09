package com.intern.learning_assistant.dto;

import lombok.Data;

@Data
public class ChatRequestDTO {
    private Long documentId;
    private String question;
}
