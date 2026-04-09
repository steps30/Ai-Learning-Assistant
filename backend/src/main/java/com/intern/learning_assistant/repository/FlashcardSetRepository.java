package com.intern.learning_assistant.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.intern.learning_assistant.entity.FlashcardSet;
import java.util.List;

@Repository
public interface FlashcardSetRepository extends JpaRepository<FlashcardSet, Long> {
    List<FlashcardSet> findByDocumentIdOrderByCreatedAtDesc(Long documentId);
    List<FlashcardSet> findAllByOrderByCreatedAtDesc();
    @Modifying
    @Transactional
    void deleteByDocumentId(Long documentId);
}