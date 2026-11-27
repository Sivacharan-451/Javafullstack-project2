
package com.example.campusconnect.controller;

import com.example.campusconnect.dto.ApiResponse;
import com.example.campusconnect.dto.AttachmentResponse;
import com.example.campusconnect.dto.AttachmentDownloadResponse;

import com.example.campusconnect.service.AttachmentService;

import org.springframework.core.io.Resource;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/complaints/{id}/attachments")
public class AttachmentController {

    private final AttachmentService attachmentService;

    public AttachmentController(AttachmentService attachmentService) {
        this.attachmentService = attachmentService;
    }

    // =========================================
    // 1. UPLOAD ATTACHMENT
    // =========================================

    @PostMapping
    public ResponseEntity<ApiResponse<AttachmentResponse>> uploadAttachment(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            Authentication authentication) throws IOException {

        AttachmentResponse attachment =
                attachmentService.uploadAttachment(
                        id,
                        file,
                        authentication.getName()
                );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>(
                        true,
                        "File uploaded successfully",
                        attachment
                ));
    }

    // =========================================
    // 2. GET ALL ATTACHMENTS
    // =========================================

    @GetMapping
    public ResponseEntity<ApiResponse<List<AttachmentResponse>>> getAttachments(
            @PathVariable Long id,
            Authentication authentication) {

        List<AttachmentResponse> attachments =
                attachmentService.getComplaintAttachments(
                        id,
                        authentication.getName()
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Attachments retrieved successfully",
                        attachments
                )
        );
    }

    // =========================================
    // 3. DOWNLOAD ATTACHMENT
    // =========================================

    @GetMapping("/{attachmentId}/download")
    public ResponseEntity<Resource> downloadAttachment(
            @PathVariable Long id,
            @PathVariable Long attachmentId,
            Authentication authentication) throws IOException {

        AttachmentDownloadResponse download =
                attachmentService.downloadAttachment(
                        id,
                        attachmentId,
                        authentication.getName()
                );

        MediaType mediaType;

        try {
            mediaType = MediaType.parseMediaType(
                    download.getFileType()
            );
        } catch (Exception e) {
            mediaType = MediaType.APPLICATION_OCTET_STREAM;
        }

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" +
                                download.getFileName().replace("\"", "") + "\""
                )
                .body(download.getResource());
    }




// =========================================
// 4. DELETE ATTACHMENT
// =========================================

@DeleteMapping("/{attachmentId}")
public ResponseEntity<ApiResponse<Void>> deleteAttachment(
        @PathVariable Long id,
        @PathVariable Long attachmentId,
        Authentication authentication) throws IOException {

    attachmentService.deleteAttachment(
            id,
            attachmentId,
            authentication.getName()
    );

    return ResponseEntity.ok(
            new ApiResponse<>(
                    true,
                    "Attachment deleted successfully",
                    null
            )
    );
}

}
