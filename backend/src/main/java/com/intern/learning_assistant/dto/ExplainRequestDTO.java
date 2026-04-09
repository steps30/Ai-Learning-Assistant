package com.intern.learning_assistant.dto;

import lombok.Data;

@Data
public class ExplainRequestDTO {
    private Long documentId;
    private String topic;
}