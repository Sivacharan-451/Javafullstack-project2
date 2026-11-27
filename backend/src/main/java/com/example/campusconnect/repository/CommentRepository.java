
package com.example.campusconnect.repository;

import com.example.campusconnect.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.List;


public interface CommentRepository extends JpaRepository<Comment, Long> {

    // Find all comments belonging to a particular complaint
    List<Comment> findByComplaintIdOrderByCreatedAtAsc(Long complaintId);

}
