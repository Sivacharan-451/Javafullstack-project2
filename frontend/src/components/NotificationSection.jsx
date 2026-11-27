
import { useEffect, useState } from "react";

import {
    getMyNotifications,
    getUnreadCount,
    markNotificationAsRead,
    markAllNotificationsAsRead
} from "../services/notificationService";

function NotificationSection({ onViewComplaint }) {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);
    const [markingAll, setMarkingAll] = useState(false);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            setError("");

            const [notificationsResponse, countResponse] =
                await Promise.all([
                    getMyNotifications(),
                    getUnreadCount()
                ]);

            if (notificationsResponse.success) {
                setNotifications(notificationsResponse.data || []);
            } else {
                setError(
                    notificationsResponse.message ||
                    "Unable to load notifications."
                );
            }

            if (countResponse.success) {
                setUnreadCount(countResponse.data || 0);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load notifications."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const isNotificationRead = (notification) =>
        notification.read ?? notification.isRead ?? false;

    const handleMarkAsRead = async (id) => {
        try {
            setUpdatingId(id);
            setError("");

            const response = await markNotificationAsRead(id);

            if (response.success) {
                setNotifications((previous) =>
                    previous.map((notification) =>
                        notification.id === id
                            ? { ...notification, read: true, isRead: true }
                            : notification
                    )
                );

                setUnreadCount((previous) => Math.max(0, previous - 1));
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update notification."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            setMarkingAll(true);
            setError("");

            const response = await markAllNotificationsAsRead();

            if (response.success) {
                setNotifications((previous) =>
                    previous.map((notification) => ({
                        ...notification,
                        read: true,
                        isRead: true
                    }))
                );

                setUnreadCount(0);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to mark all notifications as read."
            );
        } finally {
            setMarkingAll(false);
        }
    };

    const handleViewComplaint = (complaintId) => {
        if (complaintId && onViewComplaint) {
            onViewComplaint(complaintId);
        }
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    return (
        <section id="notifications" className="scroll-mt-24">

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

                <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                        Notifications
                    </h2>

                    <p className="text-gray-500 mt-1">
                        Stay updated about your complaints.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <span className="px-3 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-semibold">
                        {unreadCount} unread
                    </span>

                    <button
                        onClick={fetchNotifications}
                        disabled={loading}
                        className="px-4 py-2 bg-white border rounded-lg hover:bg-gray-50 disabled:opacity-50"
                    >
                        Refresh
                    </button>
                </div>

            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-4">
                    {error}
                </div>
            )}

            {unreadCount > 0 && (
                <div className="mb-5">
                    <button
                        onClick={handleMarkAllAsRead}
                        disabled={markingAll}
                        className="text-green-700 font-semibold hover:underline disabled:opacity-50"
                    >
                        {markingAll
                            ? "Updating..."
                            : "Mark all as read"}
                    </button>
                </div>
            )}

            {loading ? (
                <div className="bg-white rounded-xl p-8 text-center text-gray-500">
                    Loading notifications...
                </div>
            ) : notifications.length === 0 ? (
                <div className="bg-white rounded-xl p-10 text-center">
                    <h3 className="text-lg font-semibold text-gray-700">
                        No notifications yet
                    </h3>

                    <p className="text-gray-500 mt-2">
                        Complaint updates will appear here.
                    </p>
                </div>
            ) : (
                <div className="space-y-3">

                    {notifications.map((notification) => {
                        const read = isNotificationRead(notification);

                        return (
                            <div
                                key={notification.id}
                                className={`bg-white rounded-xl border p-5 ${
                                    read
                                        ? "border-gray-200"
                                        : "border-green-300 bg-green-50/40"
                                }`}
                            >
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">

                                    <div className="flex-1">

                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-semibold text-gray-800">
                                                {notification.type?.replaceAll("_", " ") || "UPDATE"}
                                            </span>

                                            {!read && (
                                                <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
                                                    NEW
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-gray-600 mt-2">
                                            {notification.message}
                                        </p>

                                        {notification.complaintId && (
                                            <p className="text-xs text-gray-500 mt-2">
                                                Complaint ID: #{notification.complaintId}
                                            </p>
                                        )}

                                        <p className="text-xs text-gray-400 mt-3">
                                            {formatDate(notification.createdAt)}
                                        </p>

                                    </div>

                                    <div className="flex flex-wrap gap-2">

                                        {notification.complaintId && onViewComplaint && (
                                            <button
                                                onClick={() =>
                                                    handleViewComplaint(
                                                        notification.complaintId
                                                    )
                                                }
                                                className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                                            >
                                                View Complaint
                                            </button>
                                        )}

                                        {!read && (
                                            <button
                                                onClick={() =>
                                                    handleMarkAsRead(notification.id)
                                                }
                                                disabled={updatingId === notification.id}
                                                className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm disabled:opacity-50"
                                            >
                                                {updatingId === notification.id
                                                    ? "Updating..."
                                                    : "Mark as read"}
                                            </button>
                                        )}

                                    </div>

                                </div>
                            </div>
                        );
                    })}

                </div>
            )}

        </section>
    );
}

export default NotificationSection;
