
import api from "../api/axiosInstance";

export const loginUser = async (credentials) => {
    const response = await api.post(
        "/api/users/login",
        credentials
    );

    return response.data;
};

export const registerUser = async (userData) => {
    const response = await api.post(
        "/api/users/register",
        userData
    );

    return response.data;
};
