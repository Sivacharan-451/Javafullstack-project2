
package com.example.campusconnect.service;

import com.example.campusconnect.dto.ComplaintRequest;
import com.example.campusconnect.entity.Complaint;
import com.example.campusconnect.entity.User;
import com.example.campusconnect.enums.ComplaintStatus;
import com.example.campusconnect.repository.ComplaintRepository;
import com.example.campusconnect.repository.UserRepository;
import com.example.campusconnect.exception.ResourceNotFoundException;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public ComplaintService(
            ComplaintRepository complaintRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // Student views their own complaints
    public List<Complaint> getMyComplaints(String email) {

        return complaintRepository.findByUser_Email(email);
    }

    // Staff views complaints assigned to them
    public List<Complaint> getAssignedComplaints(String email) {

        return complaintRepository.findByAssignedStaff_Email(email);
    }

    // Student creates a complaint
    public Complaint createComplaint(
            ComplaintRequest request,
            String studentEmail) {

        User student = userRepository.findByEmail(studentEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Student not found"));

        Complaint complaint = new Complaint();

        complaint.setTitle(request.getTitle());
        complaint.setDescription(request.getDescription());
        complaint.setCategory(request.getCategory());
        complaint.setSeverity(request.getSeverity());
        complaint.setStatus(ComplaintStatus.OPEN);
        complaint.setCreatedAt(LocalDateTime.now());
        complaint.setUser(student);

        Complaint savedComplaint = complaintRepository.save(complaint);

        // Notify all admins
        notificationService.notifyAdmins(
                savedComplaint,
                "A new complaint has been submitted: "
                        + savedComplaint.getTitle(),
                "COMPLAINT_CREATED"
        );

        return savedComplaint;
    }

    // Admin views all complaints
    public List<Complaint> getAllComplaints() {

        return complaintRepository.findAll();
    }

    // Get complaint by ID
    public Complaint getComplaintById(Long id) {

        return complaintRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Complaint not found with ID: " + id));
    }

    // Admin updates complaint details
    public Complaint updateComplaint(
            Long id,
            ComplaintRequest request) {

        Complaint complaint = getComplaintById(id);

        complaint.setTitle(request.getTitle());
        complaint.setDescription(request.getDescription());
        complaint.setCategory(request.getCategory());
        complaint.setSeverity(request.getSeverity());

        return complaintRepository.save(complaint);
    }

    // Admin deletes complaint
    public void deleteComplaint(Long id) {

        Complaint complaint = getComplaintById(id);

        complaintRepository.delete(complaint);
    }

    // Admin updates complaint status
    public Complaint updateComplaintStatus(
            Long id,
            ComplaintStatus status) {

        Complaint complaint = getComplaintById(id);

        if (status == null) {
            throw new IllegalArgumentException(
                    "Complaint status is required");
        }

        complaint.setStatus(status);

        return complaintRepository.save(complaint);
    }

    // Admin assigns complaint to staff
    public Complaint assignComplaint(
            Long complaintId,
            Long staffId) {

        Complaint complaint = getComplaintById(complaintId);

        User staff = userRepository.findById(staffId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Staff not found with ID: " + staffId));

        if (!"STAFF".equalsIgnoreCase(staff.getRole())) {
            throw new IllegalArgumentException(
                    "Selected user is not a staff member");
        }

        complaint.setAssignedStaff(staff);
        complaint.setStatus(ComplaintStatus.ASSIGNED);

        Complaint savedComplaint =
                complaintRepository.save(complaint);

        // Notify assigned staff
        notificationService.createNotification(
                savedComplaint.getAssignedStaff(),
                savedComplaint,
                "A complaint has been assigned to you: "
                        + savedComplaint.getTitle(),
                "COMPLAINT_ASSIGNED"
        );

        return savedComplaint;
    }

    // Staff updates status only for complaints assigned to them
    public Complaint updateAssignedComplaintStatus(
            Long complaintId,
            ComplaintStatus status,
            String staffEmail) {

        Complaint complaint = getComplaintById(complaintId);

        if (complaint.getAssignedStaff() == null ||
                !complaint.getAssignedStaff().getEmail()
                        .equalsIgnoreCase(staffEmail)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not assigned to this complaint");
        }

        if (status == null) {
            throw new IllegalArgumentException(
                    "Complaint status is required");
        }

        complaint.setStatus(status);

        Complaint savedComplaint =
                complaintRepository.save(complaint);

        // Notify complaint owner
        notificationService.createNotification(
                savedComplaint.getUser(),
                savedComplaint,
                "Your complaint status has been updated to: "
                        + savedComplaint.getStatus(),
                "STATUS_UPDATED"
        );

        return savedComplaint;
    }

    // Student can view only their own complaint
    public Complaint getMyComplaintById(
            Long complaintId,
            String studentEmail) {

        Complaint complaint = getComplaintById(complaintId);

        if (complaint.getUser() == null ||
                !complaint.getUser().getEmail()
                        .equalsIgnoreCase(studentEmail)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot access this complaint");
        }

        return complaint;
    }

    // Staff can view only complaints assigned to them
    public Complaint getAssignedComplaintById(
            Long complaintId,
            String staffEmail) {

        Complaint complaint = getComplaintById(complaintId);

        if (complaint.getAssignedStaff() == null ||
                !complaint.getAssignedStaff().getEmail()
                        .equalsIgnoreCase(staffEmail)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not assigned to this complaint");
        }

        return complaint;
    }

    // Pagination and filtering
    public Page<Complaint> getFilteredComplaints(
            int page,
            int size,
            ComplaintStatus status,
            String severity,
            String category) {

        if (page < 0) {
            throw new IllegalArgumentException(
                    "Page number cannot be negative");
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page size must be between 1 and 100");
        }

        // Sort newest complaints first
        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        // Start with no filtering conditions
        Specification<Complaint> specification =
                (root, query, cb) -> cb.conjunction();

        // Filter by status
        if (status != null) {

            specification = specification.and(
                    (root, query, cb) ->
                            cb.equal(root.get("status"), status)
            );
        }

        // Filter by severity
        if (severity != null && !severity.isBlank()) {

            specification = specification.and(
                    (root, query, cb) ->
                            cb.equal(
                                    cb.lower(root.get("severity")),
                                    severity.toLowerCase()
                            )
            );
        }

        // Filter by category
        if (category != null && !category.isBlank()) {

            specification = specification.and(
                    (root, query, cb) ->
                            cb.equal(
                                    cb.lower(root.get("category")),
                                    category.toLowerCase()
                            )
            );
        }

        return complaintRepository.findAll(
                specification,
                pageable
        );
    }

    // Admin dashboard statistics
    public Map<String, Long> getComplaintStatistics() {

        return Map.of(
                "totalComplaints", complaintRepository.count(),
                "openComplaints",
                complaintRepository.countByStatus(ComplaintStatus.OPEN),
                "assignedComplaints",
                complaintRepository.countByStatus(ComplaintStatus.ASSIGNED),
                "inProgressComplaints",
                complaintRepository.countByStatus(ComplaintStatus.IN_PROGRESS),
                "resolvedComplaints",
                complaintRepository.countByStatus(ComplaintStatus.RESOLVED),
                "closedComplaints",
                complaintRepository.countByStatus(ComplaintStatus.CLOSED)
        );
    }




    // Admin dashboard analytics
    public Map<String, Map<String, Long>> getComplaintAnalytics() {

        return Map.of(
                "statusDistribution",
                convertDistribution(
                        complaintRepository.getStatusDistribution()
                ),

                "severityDistribution",
                convertDistribution(
                        complaintRepository.getSeverityDistribution()
                ),

                "categoryDistribution",
                convertDistribution(
                        complaintRepository.getCategoryDistribution()
                )
        );
    }

    // Convert database aggregation results into a readable map
    private Map<String, Long> convertDistribution(
            List<Object[]> results) {

        Map<String, Long> distribution = new LinkedHashMap<>();

        for (Object[] row : results) {

            String name = String.valueOf(row[0]);
            Long count = ((Number) row[1]).longValue();

            distribution.put(name, count);
        }

        return distribution;
    }

}
