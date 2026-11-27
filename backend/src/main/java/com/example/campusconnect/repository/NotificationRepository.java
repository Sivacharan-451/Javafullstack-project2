
package com.example.campusconnect.repository;

import com.example.campusconnect.entity.Notification;

import org.springframework.data.jpa.repository.JpaRepository;


import java.util.List;
import java.util.Optional;


public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    // Get all notifications of a particular user
    List<Notification> findByRecipient_EmailOrderByCreatedAtDesc(
            String email
    );

    // Get unread notifications of a particular user
    List<Notification> findByRecipient_EmailAndIsReadFalseOrderByCreatedAtDesc(
            String email
    );

    // Count unread notifications
    long countByRecipient_EmailAndIsReadFalse(
            String email
    );

    // Find a notification belonging to a particular user
    Optional<Notification> findByIdAndRecipient_Email(
            Long id,
            String email
    );
}
