
import api from "../api/axiosInstance";

// Get logged-in user's profile
export const getMyProfile = async () => {
    const response = await api.get("/api/users/me");
    return response.data;
};

// Get all registered users (Admin only)
export const getAllUsers = async () => {
    const response = await api.get("/api/users");
    return response.data;
};
