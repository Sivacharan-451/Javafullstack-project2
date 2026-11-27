
package com.example.campusconnect.repository;

import com.example.campusconnect.entity.Attachment;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.List;


public interface AttachmentRepository
        extends JpaRepository<Attachment, Long> {

    // Find all attachments belonging to a complaint
    List<Attachment> findByComplaintIdOrderByUploadedAtAsc(
            Long complaintId
    );

}
