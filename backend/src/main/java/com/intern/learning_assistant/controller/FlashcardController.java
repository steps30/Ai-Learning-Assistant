package com.intern.learning_assistant.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.intern.learning_assistant.dto.ApiResponse;
import com.intern.learning_assistant.dto.FlashcardDTO;
import com.intern.learning_assistant.dto.FlashcardSetDTO;
import com.intern.learning_assistant.service.FlashcardService;

import java.util.List;

@RestController
@RequestMapping("/api/flashcards")
@CrossOrigin
public class FlashcardController {

    @Autowired
    private FlashcardService flashcardService;

    // Generate new set for a document
    @PostMapping("/generate/{docId}")
    public ApiResponse<FlashcardSetDTO> generate(@PathVariable Long docId) throws Exception {
        return new ApiResponse<>(true, flashcardService.generateFlashcards(docId));
    }

    // Get all sets (Flashcards page — sorted by createdAt desc)
    @GetMapping("/sets")
    public ApiResponse<List<FlashcardSetDTO>> getAllSets() {
        return new ApiResponse<>(true, flashcardService.getAllSets());
    }

    // Get sets for a specific document (Documents tab)
    @GetMapping("/sets/document/{docId}")
    public ApiResponse<List<FlashcardSetDTO>> getSetsByDocument(@PathVariable Long docId) {
        return new ApiResponse<>(true, flashcardService.getSetsByDocument(docId));
    }

    // Delete a set
    @DeleteMapping("/sets/{setId}")
    public ApiResponse<Void> deleteSet(@PathVariable Long setId) {
        flashcardService.deleteSet(setId);
        return new ApiResponse<>(true, null);
    }

    // Toggle favorite on a card
    @PatchMapping("/{id}/favorite")
    public ApiResponse<FlashcardDTO> toggleFavorite(@PathVariable Long id) {
        return new ApiResponse<>(true, flashcardService.toggleFavorite(id));
    }
}