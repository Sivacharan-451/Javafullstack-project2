
import api from "../api/axiosInstance";

// Create a complaint
export const createComplaint = async (complaintData) => {
    const response = await api.post("/api/complaints", complaintData);
    return response.data;
};

// Get student complaints
export const getMyComplaints = async () => {
    const response = await api.get("/api/complaints/my");
    return response.data;
};

// Get complaint details
export const getComplaintById = async (id) => {
    const response = await api.get(`/api/complaints/${id}`);
    return response.data;
};

// Get complaint comments
export const getComplaintComments = async (id) => {
    const response = await api.get(
        `/api/complaints/${id}/comments`
    );
    return response.data;
};

// Add comment
export const addComplaintComment = async (id, message) => {
    const response = await api.post(
        `/api/complaints/${id}/comments`,
        { message }
    );
    return response.data;
};

// Get assigned complaints for staff
export const getAssignedComplaints = async () => {
    const response = await api.get("/api/complaints/assigned");
    return response.data;
};

// Update complaint status
export const updateComplaintStatus = async (id, status) => {
    const response = await api.put(
        `/api/complaints/${id}/status`,
        { status }
    );
    return response.data;
};

//get all complaints
export const getAllComplaints = async () => {
    const response = await api.get("/api/complaints");
    return response.data;
};

// Assign complaint to a staff member
export const assignComplaint = async (complaintId, staffId) => {
    const response = await api.post(
        `/api/complaints/${complaintId}/assign`,
        { staffId: Number(staffId) }
    );

    return response.data;
};



// Get admin dashboard statistics
export const getComplaintStatistics = async () => {
    const response = await api.get("/api/complaints/statistics");
    return response.data;
};

// Get admin dashboard analytics
export const getComplaintAnalytics = async () => {
    const response = await api.get("/api/complaints/analytics");
    return response.data;
};

