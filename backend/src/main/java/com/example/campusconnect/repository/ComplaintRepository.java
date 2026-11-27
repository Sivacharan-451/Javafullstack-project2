
package com.example.campusconnect.repository;

import com.example.campusconnect.entity.Complaint;
import com.example.campusconnect.enums.ComplaintStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;


import java.util.List;

public interface ComplaintRepository extends
        JpaRepository<Complaint, Long>,
        JpaSpecificationExecutor<Complaint> {

    // Student views their own complaints
    List<Complaint> findByUser_Email(String email);

    // Staff views complaints assigned to them
    List<Complaint> findByAssignedStaff_Email(String email);

    // Count complaints by status
    long countByStatus(ComplaintStatus status);

    // Analytics: group complaints by status
    @Query("""
            SELECT c.status, COUNT(c)
            FROM Complaint c
            GROUP BY c.status
            """)
    List<Object[]> getStatusDistribution();

    // Analytics: group complaints by severity
    @Query("""
            SELECT LOWER(c.severity), COUNT(c)
            FROM Complaint c
            WHERE c.severity IS NOT NULL
            GROUP BY LOWER(c.severity)
            """)
    List<Object[]> getSeverityDistribution();

    // Analytics: group complaints by category
    @Query("""
            SELECT LOWER(c.category), COUNT(c)
            FROM Complaint c
            WHERE c.category IS NOT NULL
            GROUP BY LOWER(c.category)
            """)
    List<Object[]> getCategoryDistribution();
}
