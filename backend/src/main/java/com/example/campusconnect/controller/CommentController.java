
package com.example.campusconnect.controller;

import com.example.campusconnect.dto.ApiResponse;
import com.example.campusconnect.dto.CommentRequest;
import com.example.campusconnect.dto.CommentResponse;
import com.example.campusconnect.service.CommentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/complaints/{id}/comments")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    // Student, Staff or Admin adds a comment
    @PostMapping
    public ResponseEntity<ApiResponse<CommentResponse>> addComment(

            @PathVariable Long id,

            @Valid @RequestBody CommentRequest request,

            Authentication authentication) {

        CommentResponse comment = commentService.addComment(
                id,
                request,
                authentication.getName()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(
                new ApiResponse<>(
                        true,
                        "Comment added successfully",
                        comment
                )
        );
    }

    // Student, Staff or Admin views complaint comments
    @GetMapping
    public ResponseEntity<ApiResponse<List<CommentResponse>>> getComments(

            @PathVariable Long id,

            Authentication authentication) {

        List<CommentResponse> comments =
                commentService.getComplaintComments(
                        id,
                        authentication.getName()
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Comments retrieved successfully",
                        comments
                )
        );
    }
}
