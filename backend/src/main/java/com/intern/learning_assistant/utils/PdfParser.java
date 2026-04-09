package com.intern.learning_assistant.utils;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.web.multipart.MultipartFile;

public class PdfParser {

    public static String extractText(MultipartFile file) throws Exception {
        byte[] bytes = file.getBytes();
        PDDocument document = Loader.loadPDF(bytes);
        PDFTextStripper stripper = new PDFTextStripper();
        String text = stripper.getText(document);
        document.close();
        return text;
    }
}
