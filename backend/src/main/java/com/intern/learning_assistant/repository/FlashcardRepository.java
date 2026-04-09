package com.intern.learning_assistant.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.intern.learning_assistant.entity.Flashcard;
import java.util.List;

@Repository
public interface FlashcardRepository extends JpaRepository<Flashcard, Long> {
    List<Flashcard> findByDocumentId(Long documentId);
    List<Flashcard> findByFlashcardSetId(Long setId);
    List<Flashcard> findByIsFavoriteTrue();
    List<Flashcard> findByDocumentIdAndIsFavoriteTrue(Long documentId);
}