package com.intern.learning_assistant.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.intern.learning_assistant.entity.Document;
import com.intern.learning_assistant.repository.DocumentRepository;
import com.intern.learning_assistant.utils.PdfParser;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DocumentService {

    @Autowired
    private DocumentRepository documentRepo;

    public Document upload(MultipartFile file, String title) throws Exception {
        String content = PdfParser.extractText(file);

        Document doc = new Document();
        doc.setTitle(title != null && !title.isBlank() ? title : file.getOriginalFilename());
        doc.setFileName(file.getOriginalFilename());
        doc.setContent(content);
        doc.setFileContent(file.getBytes());
        doc.setFileSize(file.getSize());
        doc.setUploadDate(LocalDateTime.now());

        return documentRepo.save(doc);
    }

    public List<Document> getAll() {
        return documentRepo.findAllByOrderByUploadDateDesc();
    }

    public Document getById(Long id) {
        return documentRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Document not found"));
    }

    public byte[] getFileContent(Long id) {
        Document doc = getById(id);
        if (doc.getFileContent() == null) {
            throw new RuntimeException("File content not available");
        }
        return doc.getFileContent();
    }
}