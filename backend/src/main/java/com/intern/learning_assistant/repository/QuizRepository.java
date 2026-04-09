package com.intern.learning_assistant.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.intern.learning_assistant.entity.Quiz;

import java.util.List;

@Repository
public interface QuizRepository extends JpaRepository<Quiz, Long> {

    // Get all quiz questions for a document
    List<Quiz> findByDocumentId(Long documentId);
     @Modifying
    @Transactional
    void deleteByDocumentId(Long documentId);
}
