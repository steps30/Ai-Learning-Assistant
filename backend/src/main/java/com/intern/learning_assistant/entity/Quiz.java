package com.intern.learning_assistant.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "quizzes")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Quiz {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Question text
    @Column(columnDefinition = "TEXT")
    private String question;

    // Store options as JSON string
    @Column(columnDefinition = "TEXT")
    private String options;

    // Correct answer
    private String correctAnswer;

    // Link to document
    @JsonIgnore
    @ManyToOne
    private Document document;
}