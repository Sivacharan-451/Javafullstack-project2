
package com.example.campusconnect.service;

import com.example.campusconnect.dto.NotificationResponse;
import com.example.campusconnect.entity.Complaint;
import com.example.campusconnect.entity.Notification;
import com.example.campusconnect.entity.User;
import com.example.campusconnect.exception.ResourceNotFoundException;
import com.example.campusconnect.repository.NotificationRepository;
import com.example.campusconnect.repository.UserRepository;


import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository) {

        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    // =====================================
    // 1. CREATE NOTIFICATION
    // =====================================

    public void createNotification(
            User recipient,
            Complaint complaint,
            String message,
            String type) {

        Notification notification = new Notification();

        notification.setRecipient(recipient);
        notification.setComplaint(complaint);
        notification.setMessage(message);
        notification.setType(type);
        notification.setRead(false);

        notificationRepository.save(notification);
    }

    // =====================================
    // 2. NOTIFY ALL ADMINS
    // =====================================

    public void notifyAdmins(
            Complaint complaint,
            String message,
            String type) {

        List<User> admins = userRepository.findAll()
                .stream()
                .filter(user ->
                        "ADMIN".equalsIgnoreCase(user.getRole()))
                .collect(Collectors.toList());

        for (User admin : admins) {
            createNotification(admin, complaint, message, type);
        }
    }

    // =====================================
    // 3. GET ALL NOTIFICATIONS
    // =====================================

    @Transactional(readOnly = true)
    public List<NotificationResponse> getMyNotifications(
            String email) {

        return notificationRepository
                .findByRecipient_EmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    // =====================================
    // 4. GET UNREAD NOTIFICATIONS
    // =====================================

    @Transactional(readOnly = true)
    public List<NotificationResponse> getUnreadNotifications(
            String email) {

        return notificationRepository
                .findByRecipient_EmailAndIsReadFalseOrderByCreatedAtDesc(
                        email)
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    // =====================================
    // 5. GET UNREAD COUNT
    // =====================================

    @Transactional(readOnly = true)
    public long getUnreadCount(String email) {

        return notificationRepository
                .countByRecipient_EmailAndIsReadFalse(email);
    }

    // =====================================
    // 6. MARK ONE NOTIFICATION AS READ
    // =====================================

    public NotificationResponse markAsRead(
            Long notificationId,
            String email) {

        Notification notification = notificationRepository
                .findByIdAndRecipient_Email(notificationId, email)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Notification not found"));

        notification.setRead(true);

        Notification saved =
                notificationRepository.save(notification);

        return convertToResponse(saved);
    }

    // =====================================
    // 7. MARK ALL NOTIFICATIONS AS READ
    // =====================================

    @Transactional
    public void markAllAsRead(String email) {

        List<Notification> notifications =
                notificationRepository
                        .findByRecipient_EmailAndIsReadFalseOrderByCreatedAtDesc(
                                email);

        for (Notification notification : notifications) {
            notification.setRead(true);
        }

        notificationRepository.saveAll(notifications);
    }

    // =====================================
    // 8. CONVERT ENTITY TO DTO
    // =====================================

    private NotificationResponse convertToResponse(
            Notification notification) {

        Long complaintId = notification.getComplaint() != null
                ? notification.getComplaint().getId()
                : null;

        return new NotificationResponse(
                notification.getId(),
                notification.getMessage(),
                notification.getType(),
                notification.isRead(),
                complaintId,
                notification.getCreatedAt()
        );
    }
}
