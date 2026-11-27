
package com.example.campusconnect.controller;

import com.example.campusconnect.dto.ApiResponse;
import com.example.campusconnect.dto.NotificationResponse;
import com.example.campusconnect.service.NotificationService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(
            NotificationService notificationService) {

        this.notificationService = notificationService;
    }

    // =====================================
    // 1. GET ALL MY NOTIFICATIONS
    // =====================================

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<NotificationResponse>>>
            getMyNotifications(Authentication authentication) {

        List<NotificationResponse> notifications =
                notificationService.getMyNotifications(
                        authentication.getName());

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Notifications retrieved successfully",
                        notifications
                )
        );
    }

    // =====================================
    // 2. GET UNREAD NOTIFICATIONS
    // =====================================

    @GetMapping("/unread")
    public ResponseEntity<ApiResponse<List<NotificationResponse>>>
            getUnreadNotifications(Authentication authentication) {

        List<NotificationResponse> notifications =
                notificationService.getUnreadNotifications(
                        authentication.getName());

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Unread notifications retrieved successfully",
                        notifications
                )
        );
    }

    // =====================================
    // 3. GET UNREAD COUNT
    // =====================================

    @GetMapping("/unread/count")
    public ResponseEntity<ApiResponse<Long>>
            getUnreadCount(Authentication authentication) {

        long count = notificationService.getUnreadCount(
                authentication.getName());

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Unread notification count retrieved successfully",
                        count
                )
        );
    }

    // =====================================
    // 4. MARK ONE NOTIFICATION AS READ
    // =====================================

    @PutMapping("/{id}/read")
    public ResponseEntity<ApiResponse<NotificationResponse>>
            markAsRead(
                    @PathVariable Long id,
                    Authentication authentication) {

        NotificationResponse notification =
                notificationService.markAsRead(
                        id,
                        authentication.getName());

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Notification marked as read",
                        notification
                )
        );
    }

    // =====================================
    // 5. MARK ALL NOTIFICATIONS AS READ
    // =====================================

    @PutMapping("/read-all")
    public ResponseEntity<ApiResponse<Void>>
            markAllAsRead(Authentication authentication) {

        notificationService.markAllAsRead(
                authentication.getName());

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "All notifications marked as read",
                        null
                )
        );
    }
}
