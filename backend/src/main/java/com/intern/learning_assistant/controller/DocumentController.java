package com.intern.learning_assistant.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.intern.learning_assistant.dto.ApiResponse;
import com.intern.learning_assistant.entity.Document;
import com.intern.learning_assistant.service.DocumentService;

import java.util.List;

@RestController
@RequestMapping("/api/documents")
@CrossOrigin
public class DocumentController {

    @Autowired
    private DocumentService documentService;

    // Upload PDF (with optional title)
    @PostMapping("/upload")
    public ApiResponse<Document> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "title", required = false) String title) throws Exception {
        Document doc = documentService.upload(file, title);
        return new ApiResponse<>(true, doc);
    }

    // Get all documents (for sidebar list)
    @GetMapping
    public ApiResponse<List<Document>> getAll() {
        return new ApiResponse<>(true, documentService.getAll());
    }

    // Get document metadata
    @GetMapping("/{id}")
    public ApiResponse<Document> getDocument(@PathVariable Long id) {
        return new ApiResponse<>(true, documentService.getById(id));
    }

    // Serve raw PDF bytes — used by iframe and "open in new tab"
    @GetMapping("/{id}/file")
    public ResponseEntity<byte[]> getFile(@PathVariable Long id) {
        byte[] content = documentService.getFileContent(id);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header("Content-Disposition", "inline; filename=\"document.pdf\"")
                .body(content);
    }
}