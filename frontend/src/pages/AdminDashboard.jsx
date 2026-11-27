
import React, { useEffect, useState } from "react";

import LogoutButton from "../components/LogoutButton";
import AdminStatistics from "../components/AdminStatistics";
import RecentComplaints from "../components/RecentComplaints";
import AdminComplaints from "../components/AdminComplaints";
import AdminAssignment from "../components/AdminAssignment";
import AdminUsers from "../components/AdminUsers";
import NotificationSection from "../components/NotificationSection";
import AdminAnalytics from "../components/AdminAnalytics";
import ComplaintDetails from "../components/ComplaintDetails";

import { getMyProfile } from "../services/userService";

function AdminDashboard() {
    const [activeSection, setActiveSection] = useState("dashboard");
    const [selectedComplaintId, setSelectedComplaintId] = useState(null);

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch admin profile
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getMyProfile();
                const profileData = response?.data ?? response;

                setProfile(profileData);

            } catch (err) {
                console.error("Profile loading error:", err);
                setError("Unable to load admin profile.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    // Open the exact complaint from a notification
    const openComplaint = (complaintId) => {
        setSelectedComplaintId(complaintId);
        setActiveSection("complaints");
    };

    // Return to all complaints
    const closeComplaint = () => {
        setSelectedComplaintId(null);
    };

    // Change section and clear selected complaint
    const changeSection = (section) => {
        setActiveSection(section);
        setSelectedComplaintId(null);
    };

    const menuItems = [
        {
            id: "dashboard",
            label: "Dashboard",
            icon: "📊"
        },
        {
            id: "complaints",
            label: "All Complaints",
            icon: "📋"
        },
        {
            id: "assign",
            label: "Assign Complaints",
            icon: "👥"
        },
        {
            id: "users",
            label: "Manage Users",
            icon: "👤"
        },
        {
            id: "notifications",
            label: "Notifications",
            icon: "🔔"
        },
        {
            id: "analytics",
            label: "Analytics",
            icon: "📈"
        },
        {
            id: "profile",
            label: "My Profile",
            icon: "⚙️"
        }
    ];

    const renderContent = () => {
        switch (activeSection) {

            case "dashboard":
                return (
                    <>
                        <AdminStatistics />
                        <RecentComplaints />
                    </>
                );

            case "complaints":
                return selectedComplaintId ? (
                    <div>
                        <button
                            onClick={closeComplaint}
                            className="mb-5 bg-gray-800 text-white px-5 py-2 rounded-lg hover:bg-gray-700"
                        >
                            Back to All Complaints
                        </button>

                        <ComplaintDetails
                            complaintId={selectedComplaintId}
                        />
                    </div>
                ) : (
                    <AdminComplaints />
                );

            case "assign":
                return <AdminAssignment />;

            case "users":
                return <AdminUsers />;

            case "notifications":
                return (
                    <NotificationSection
                        onViewComplaint={openComplaint}
                    />
                );

            case "analytics":
                return <AdminAnalytics />;

            case "profile":
                return (
                    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm max-w-2xl">
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">
                            Admin Profile
                        </h2>

                        {loading ? (
                            <p className="text-gray-500">
                                Loading profile...
                            </p>
                        ) : error ? (
                            <p className="text-red-600">
                                {error}
                            </p>
                        ) : profile ? (
                            <div className="space-y-5">

                                <div>
                                    <p className="text-sm text-gray-500">
                                        Admin ID
                                    </p>
                                    <p className="font-semibold text-gray-800">
                                        {profile.id}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-gray-500">
                                        Name
                                    </p>
                                    <p className="font-semibold text-gray-800">
                                        {profile.name}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-gray-500">
                                        Email
                                    </p>
                                    <p className="font-semibold text-gray-800">
                                        {profile.email}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-gray-500">
                                        Role
                                    </p>
                                    <span className="inline-block mt-1 px-3 py-1 rounded-full bg-gray-100 text-gray-800 text-sm font-semibold">
                                        {profile.role}
                                    </span>
                                </div>

                            </div>
                        ) : (
                            <p className="text-gray-500">
                                No profile information available.
                            </p>
                        )}
                    </div>
                );

            default:
                return (
                    <p className="text-gray-500">
                        Select a section from the sidebar.
                    </p>
                );
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row">

            {/* Sidebar */}
            <aside className="w-full md:w-64 bg-white border-r border-gray-200 flex flex-col">

                <div className="p-6 border-b border-gray-200">
                    <h1 className="text-2xl font-bold text-gray-800">
                        CampusConnect
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        Admin Dashboard
                    </p>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2">

                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => changeSection(item.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition ${
                                activeSection === item.id
                                    ? "bg-gray-200 text-gray-900 font-semibold"
                                    : "text-gray-600 hover:bg-gray-100"
                            }`}
                        >
                            <span>{item.icon}</span>
                            <span>{item.label}</span>
                        </button>
                    ))}

                </nav>

                {/* Logout */}
                <div className="p-4 border-t border-gray-200">
                    <LogoutButton />
                </div>

            </aside>

            {/* Main Content */}
            <main className="flex-1 min-w-0">

                {/* Header */}
                <header className="bg-white border-b border-gray-200 px-6 py-5 flex flex-wrap justify-between items-center gap-3">

                    <div>
                        <h2 className="text-xl font-bold text-gray-800">
                            {selectedComplaintId
                                ? `Complaint #${selectedComplaintId}`
                                : menuItems.find(
                                    (item) => item.id === activeSection
                                )?.label}
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                            Welcome to CampusConnect Administration
                        </p>
                    </div>

                    <div className="text-sm text-gray-600">
                        {profile?.name
                            ? `Welcome, ${profile.name}`
                            : "Administrator"}
                    </div>

                </header>

                {/* Dynamic Section Content */}
                <div className="p-4 md:p-6">
                    {renderContent()}
                </div>

            </main>

        </div>
    );
}

export default AdminDashboard;
