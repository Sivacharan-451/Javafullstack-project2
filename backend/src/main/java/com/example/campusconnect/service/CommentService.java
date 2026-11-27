
package com.example.campusconnect.service;

import com.example.campusconnect.dto.CommentRequest;
import com.example.campusconnect.dto.CommentResponse;
import com.example.campusconnect.entity.Comment;
import com.example.campusconnect.entity.Complaint;
import com.example.campusconnect.entity.User;
import com.example.campusconnect.repository.CommentRepository;
import com.example.campusconnect.repository.ComplaintRepository;
import com.example.campusconnect.repository.UserRepository;
import com.example.campusconnect.exception.ResourceNotFoundException;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public CommentService(
            CommentRepository commentRepository,
            ComplaintRepository complaintRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.commentRepository = commentRepository;
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // Add a comment to a complaint
    public CommentResponse addComment(
            Long complaintId,
            CommentRequest request,
            String userEmail) {

        // Find logged-in user
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        // Find complaint
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Complaint not found with ID: " + complaintId));

        // Check authorization
        checkCommentPermission(complaint, user);

        // Validate message
        if (request.getMessage() == null ||
                request.getMessage().isBlank()) {

            throw new IllegalArgumentException(
                    "Comment message cannot be empty");
        }

        // Create comment
        Comment comment = new Comment();

        comment.setMessage(request.getMessage().trim());
        comment.setComplaint(complaint);
        comment.setUser(user);

        // Save comment
        Comment savedComment = commentRepository.save(comment);

        // Notify complaint owner if someone else commented
        if (complaint.getUser() != null &&
                !complaint.getUser().getId().equals(user.getId())) {

            notificationService.createNotification(
                    complaint.getUser(),
                    complaint,
                    "A new comment was added to your complaint: "
                            + complaint.getTitle(),
                    "NEW_COMMENT"
            );
        }

        // Notify assigned staff if someone else commented
        if (complaint.getAssignedStaff() != null &&
                !complaint.getAssignedStaff().getId().equals(user.getId()) &&
                !complaint.getAssignedStaff().getId()
                        .equals(complaint.getUser().getId())) {

            notificationService.createNotification(
                    complaint.getAssignedStaff(),
                    complaint,
                    "A new comment was added to an assigned complaint: "
                            + complaint.getTitle(),
                    "NEW_COMMENT"
            );
        }

        // Return response
        return convertToResponse(savedComment);
    }

    // Get all comments for a complaint
    public List<CommentResponse> getComplaintComments(
            Long complaintId,
            String userEmail) {

        // Find logged-in user
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        // Find complaint
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Complaint not found with ID: " + complaintId));

        // Check authorization
        checkCommentPermission(complaint, user);

        // Retrieve comments
        List<Comment> comments =
                commentRepository.findByComplaintIdOrderByCreatedAtAsc(
                        complaintId);

        // Convert entities into DTOs
        return comments.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    // Authorization logic
    private void checkCommentPermission(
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

    // Convert Comment entity into CommentResponse DTO
    private CommentResponse convertToResponse(Comment comment) {

        return new CommentResponse(
                comment.getId(),
                comment.getMessage(),
                comment.getUser().getName(),
                comment.getCreatedAt()
        );
    }
}
