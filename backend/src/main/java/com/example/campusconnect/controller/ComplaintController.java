
package com.example.campusconnect.controller;

import com.example.campusconnect.dto.ApiResponse;
import com.example.campusconnect.dto.ComplaintRequest;
import com.example.campusconnect.dto.AssignComplaintRequest;
import com.example.campusconnect.dto.StatusUpdateRequest;
import com.example.campusconnect.entity.Complaint;
import com.example.campusconnect.enums.ComplaintStatus;
import com.example.campusconnect.service.ComplaintService;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    // Student creates complaint
    @PostMapping
    public ResponseEntity<ApiResponse<Complaint>> createComplaint(
            @RequestBody ComplaintRequest request,
            Authentication authentication) {

        Complaint complaint = complaintService.createComplaint(
                request,
                authentication.getName()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(
                new ApiResponse<>(
                        true,
                        "Complaint created successfully",
                        complaint
                )
        );
    }

    // Admin views complaints with pagination and filtering
    @GetMapping
    public ResponseEntity<ApiResponse<Page<Complaint>>> getAllComplaints(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) String severity,
            @RequestParam(required = false) String category) {

        Page<Complaint> complaints =
                complaintService.getFilteredComplaints(
                        page,
                        size,
                        status,
                        severity,
                        category
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Complaints retrieved successfully",
                        complaints
                )
        );
    }

    // Admin dashboard statistics
    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getComplaintStatistics() {

        Map<String, Long> statistics =
                complaintService.getComplaintStatistics();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Complaint statistics retrieved successfully",
                        statistics
                )
        );
    }

    // Student, assigned Staff, or Admin views complaint by ID
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Complaint>> getComplaintById(
            @PathVariable Long id,
            Authentication authentication) {

        boolean isStudent = authentication.getAuthorities()
                .stream()
                .anyMatch(a ->
                        a.getAuthority().equals("ROLE_STUDENT"));

        boolean isStaff = authentication.getAuthorities()
                .stream()
                .anyMatch(a ->
                        a.getAuthority().equals("ROLE_STAFF"));

        Complaint complaint;

        if (isStudent) {

            complaint = complaintService.getMyComplaintById(
                    id,
                    authentication.getName()
            );

        } else if (isStaff) {

            complaint = complaintService.getAssignedComplaintById(
                    id,
                    authentication.getName()
            );

        } else {

            complaint = complaintService.getComplaintById(id);
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Complaint retrieved successfully",
                        complaint
                )
        );
    }

    // Admin updates complaint details
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Complaint>> updateComplaint(
            @PathVariable Long id,
            @RequestBody ComplaintRequest request) {

        Complaint complaint = complaintService.updateComplaint(id, request);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Complaint updated successfully",
                        complaint
                )
        );
    }

    // Admin deletes complaint
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteComplaint(
            @PathVariable Long id) {

        complaintService.deleteComplaint(id);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Complaint deleted successfully",
                        null
                )
        );
    }

    // Student views their own complaints
    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<Complaint>>> getMyComplaints(
            Authentication authentication) {

        List<Complaint> complaints =
                complaintService.getMyComplaints(
                        authentication.getName()
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Your complaints retrieved successfully",
                        complaints
                )
        );
    }

    // Staff views assigned complaints
    @GetMapping("/assigned")
    public ResponseEntity<ApiResponse<List<Complaint>>> getAssignedComplaints(
            Authentication authentication) {

        List<Complaint> complaints =
                complaintService.getAssignedComplaints(
                        authentication.getName()
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Assigned complaints retrieved successfully",
                        complaints
                )
        );
    }

    // Admin assigns complaint to staff
    @PostMapping("/{id}/assign")
    public ResponseEntity<ApiResponse<Complaint>> assignComplaint(
            @PathVariable Long id,
            @RequestBody AssignComplaintRequest request) {

        Complaint complaint = complaintService.assignComplaint(
                id,
                request.getStaffId()
        );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Complaint assigned successfully",
                        complaint
                )
        );
    }

    // Staff and Admin update complaint status
    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<Complaint>> updateComplaintStatus(
            @PathVariable Long id,
            @RequestBody StatusUpdateRequest request,
            Authentication authentication) {

        boolean isAdmin = authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));

        Complaint complaint;

        if (isAdmin) {

            complaint = complaintService.updateComplaintStatus(
                    id,
                    request.getStatus()
            );

        } else {

            complaint = complaintService.updateAssignedComplaintStatus(
                    id,
                    request.getStatus(),
                    authentication.getName()
            );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Complaint status updated successfully",
                        complaint
                )
        );
    }



    // Admin dashboard analytics
    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<Map<String, Map<String, Long>>>> getComplaintAnalytics() {

        Map<String, Map<String, Long>> analytics =
                complaintService.getComplaintAnalytics();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Complaint analytics retrieved successfully",
                        analytics
                )
        );
    }

}
