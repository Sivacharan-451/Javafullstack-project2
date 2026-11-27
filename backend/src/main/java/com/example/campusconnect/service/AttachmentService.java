
package com.example.campusconnect.service;

import com.example.campusconnect.dto.AttachmentResponse;
import com.example.campusconnect.dto.AttachmentDownloadResponse;

import com.example.campusconnect.entity.Attachment;
import com.example.campusconnect.entity.Complaint;
import com.example.campusconnect.entity.User;

import com.example.campusconnect.exception.ResourceNotFoundException;

import com.example.campusconnect.repository.AttachmentRepository;
import com.example.campusconnect.repository.ComplaintRepository;
import com.example.campusconnect.repository.UserRepository;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AttachmentService {

    private final AttachmentRepository attachmentRepository;
    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final Path uploadPath;

    private static final Set<String> ALLOWED_EXTENSIONS =
            Set.of("jpg", "jpeg", "png", "gif", "webp", "pdf");

    public AttachmentService(
            AttachmentRepository attachmentRepository,
            ComplaintRepository complaintRepository,
            UserRepository userRepository,
            @Qualifier("attachmentUploadPath") Path uploadPath) {

        this.attachmentRepository = attachmentRepository;
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
        this.uploadPath = uploadPath;
    }

    // =========================================
    // 1. UPLOAD ATTACHMENT
    // =========================================

    public AttachmentResponse uploadAttachment(
            Long complaintId,
            MultipartFile file,
            String userEmail) throws IOException {

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Complaint not found with ID: " + complaintId));

        checkPermission(complaint, user);

        validateFile(file);

        String originalFileName = file.getOriginalFilename();

        String extension = originalFileName.substring(
                originalFileName.lastIndexOf(".") + 1
        ).toLowerCase();

        String storedFileName = UUID.randomUUID() + "." + extension;

        Path destination = uploadPath.resolve(storedFileName)
                .normalize();

        if (!destination.startsWith(uploadPath)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid file path");
        }

        Files.copy(
                file.getInputStream(),
                destination,
                StandardCopyOption.REPLACE_EXISTING
        );

        try {

            Attachment attachment = new Attachment();

            attachment.setFileName(originalFileName);
            attachment.setFilePath(storedFileName);
            attachment.setFileType(file.getContentType());
            attachment.setComplaint(complaint);
            attachment.setUser(user);

            Attachment savedAttachment =
                    attachmentRepository.save(attachment);

            return convertToResponse(savedAttachment);

        } catch (RuntimeException e) {

            Files.deleteIfExists(destination);
            throw e;
        }
    }

    // =========================================
    // 2. GET ALL COMPLAINT ATTACHMENTS
    // =========================================

    public List<AttachmentResponse> getComplaintAttachments(
            Long complaintId,
            String userEmail) {

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Complaint not found with ID: " + complaintId));

        checkPermission(complaint, user);

        List<Attachment> attachments =
                attachmentRepository.findByComplaintIdOrderByUploadedAtAsc(
                        complaintId);

        return attachments.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    // =========================================
    // 3. DOWNLOAD ATTACHMENT
    // =========================================

    public AttachmentDownloadResponse downloadAttachment(
            Long complaintId,
            Long attachmentId,
            String userEmail) throws IOException {

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Complaint not found with ID: " + complaintId));

        // Check whether user can access this complaint
        checkPermission(complaint, user);

        // Find attachment
        Attachment attachment = attachmentRepository.findById(attachmentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Attachment not found with ID: " + attachmentId));

        // Verify attachment belongs to requested complaint
        if (!attachment.getComplaint().getId().equals(complaintId)) {
            throw new ResourceNotFoundException(
                    "Attachment does not belong to this complaint");
        }

        // Locate stored file
        Path filePath = uploadPath.resolve(
                attachment.getFilePath()
        ).normalize();

        if (!filePath.startsWith(uploadPath)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid file path");
        }

        Resource resource = new UrlResource(filePath.toUri());

        if (!resource.exists() || !resource.isReadable()) {
            throw new ResourceNotFoundException(
                    "Attachment file not found on server");
        }

        return new AttachmentDownloadResponse(
                resource,
                attachment.getFileName(),
                attachment.getFileType()
        );
    }

    // =========================================
    // 4. VALIDATE FILE
    // =========================================

    private void validateFile(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a file");
        }

        if (file.getSize() > 10 * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "File size cannot exceed 10 MB");
        }

        String originalFileName = file.getOriginalFilename();

        if (originalFileName == null ||
                !originalFileName.matches("^[^/\\\\]+\\.[a-zA-Z0-9]+$")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid filename");
        }

        String extension = originalFileName.substring(
                originalFileName.lastIndexOf(".") + 1
        ).toLowerCase();

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only JPG, JPEG, PNG, GIF, WEBP and PDF files are allowed");
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !(contentType.equalsIgnoreCase("application/pdf") ||
                  contentType.toLowerCase().startsWith("image/"))) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Unsupported file type");
        }
    }

    // =========================================
    // 5. CHECK USER PERMISSIONS
    // =========================================

    private void checkPermission(
            Complaint complaint,
            User user) {

        String role = user.getRole();

        if ("ADMIN".equalsIgnoreCase(role)) {
            return;
        }

        if ("STUDENT".equalsIgnoreCase(role)) {

            if (complaint.getUser() == null ||
                    !complaint.getUser().getId().equals(user.getId())) {

                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "You cannot access this complaint");
            }

            return;
        }

        if ("STAFF".equalsIgnoreCase(role)) {

            if (complaint.getAssignedStaff() == null ||
                    !complaint.getAssignedStaff().getId()
                            .equals(user.getId())) {

                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "You are not assigned to this complaint");
            }

            return;
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "You are not authorized to access this complaint");
    }

    // =========================================
    // 6. CONVERT ENTITY TO RESPONSE DTO
    // =========================================

    private AttachmentResponse convertToResponse(
            Attachment attachment) {

        return new AttachmentResponse(
                attachment.getId(),
                attachment.getFileName(),
                attachment.getFileType(),
                attachment.getComplaint().getId(),
                attachment.getUploadedAt()
        );
    }




// =========================================
// 7. DELETE ATTACHMENT
// =========================================

public void deleteAttachment(
        Long complaintId,
        Long attachmentId,
        String userEmail) throws IOException {

    User user = userRepository.findByEmail(userEmail)
            .orElseThrow(() ->
                    new ResourceNotFoundException("User not found"));

    Complaint complaint = complaintRepository.findById(complaintId)
            .orElseThrow(() ->
                    new ResourceNotFoundException(
                            "Complaint not found with ID: " + complaintId));

    // Check access to complaint
    checkPermission(complaint, user);

    Attachment attachment = attachmentRepository.findById(attachmentId)
            .orElseThrow(() ->
                    new ResourceNotFoundException(
                            "Attachment not found"));

    // Verify attachment belongs to requested complaint
    if (!attachment.getComplaint().getId().equals(complaintId)) {
        throw new ResourceNotFoundException(
                "Attachment does not belong to this complaint");
    }

    // Only uploader or ADMIN can delete
    boolean isAdmin = "ADMIN".equalsIgnoreCase(user.getRole());

    boolean isUploader =
            attachment.getUser().getId().equals(user.getId());

    if (!isAdmin && !isUploader) {
        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Only the uploader or admin can delete this attachment");
    }

    // Locate stored file
    Path filePath = uploadPath.resolve(
            attachment.getFilePath()
    ).normalize();

    if (!filePath.startsWith(uploadPath)) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid file path");
    }

    // Delete physical file
    Files.deleteIfExists(filePath);

    // Delete attachment record from database
    attachmentRepository.delete(attachment);
}

}
