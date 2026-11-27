
import api from "../api/axiosInstance";

export const getMyNotifications = async () => {
    const response = await api.get("/api/notifications/my");
    return response.data;
};

export const getUnreadNotifications = async () => {
    const response = await api.get("/api/notifications/unread");
    return response.data;
};

export const getUnreadCount = async () => {
    const response = await api.get("/api/notifications/unread/count");
    return response.data;
};

export const markNotificationAsRead = async (id) => {
    const response = await api.put(`/api/notifications/${id}/read`);
    return response.data;
};

export const markAllNotificationsAsRead = async () => {
    const response = await api.put("/api/notifications/read-all");
    return response.data;
};
