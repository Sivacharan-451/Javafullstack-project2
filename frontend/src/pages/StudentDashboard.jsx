
import { useEffect, useState } from "react";

import LogoutButton from "../components/LogoutButton";
import CreateComplaint from "../components/CreateComplaint";
import MyComplaints from "../components/MyComplaints";
import ComplaintDetails from "../components/ComplaintDetails";
import NotificationSection from "../components/NotificationSection";

import { getMyProfile } from "../services/userService";
import { useAuth } from "../context/AuthContext";
import { getMyComplaints } from "../services/complaintService";

function StudentDashboard() {
    const { user } = useAuth();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedComplaintId, setSelectedComplaintId] =
        useState(null);

    const [complaintStats, setComplaintStats] = useState({
    total: 0,
    pending: 0,
    resolved: 0
});

const [complaintsLoading, setComplaintsLoading] = useState(true);

   //fetch complaint status
   useEffect(() => {
    const fetchComplaintStats = async () => {
        try {
            const response = await getMyComplaints();

            const complaints = Array.isArray(response.data)
                ? response.data
                : Array.isArray(response.data?.content)
                    ? response.data.content
                    : [];

            const pending = complaints.filter((complaint) =>
                ["OPEN", "ASSIGNED", "IN_PROGRESS"].includes(
                    complaint.status?.toUpperCase()
                )
            ).length;

            const resolved = complaints.filter((complaint) =>
                ["RESOLVED", "CLOSED"].includes(
                    complaint.status?.toUpperCase()
                )
            ).length;

            setComplaintStats({
                total: complaints.length,
                pending,
                resolved
            });

        } catch (error) {
            console.error("Failed to load complaint statistics:", error);
        } finally {
            setComplaintsLoading(false);
        }
    };

    fetchComplaintStats();
}, []);

   

    // Fetch student profile
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await getMyProfile();

                if (response.success) {
                    setProfile(response.data);
                } else {
                    setError("Unable to load profile.");
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to load student profile."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    // Sidebar navigation
    const navigation = [
        { name: "Dashboard", href: "#overview", icon: "🏠" },
        { name: "My Complaints", href: "#my-complaints", icon: "📋" },
        { name: "Create Complaint", href: "#create", icon: "➕" },
        { name: "Notifications", href: "#notifications", icon: "🔔" },
        { name: "My Profile", href: "#profile", icon: "👤" }
    ];

    const studentName =
        profile?.name || user?.email || "Student";

    // Open complaint from My Complaints or Notifications
    const openComplaint = (complaintId) => {
        if (!complaintId) return;

        setSelectedComplaintId(complaintId);

        setTimeout(() => {
            document
                .getElementById("my-complaints")
                ?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
        }, 100);
    };

    return (
        <div className="min-h-screen bg-gray-100 flex">

            {/* Sidebar */}
            <aside className="w-64 bg-white shadow-md hidden md:flex flex-col fixed h-screen">

                <div className="p-6 border-b">
                    <h1 className="text-2xl font-bold text-green-700">
                        CampusConnect
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        Student Portal
                    </p>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    {navigation.map((item) => (
                        <a
                            key={item.name}
                            href={item.href}
                            onClick={() => {
                                if (item.name !== "My Complaints") {
                                    setSelectedComplaintId(null);
                                }
                            }}
                            className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-green-50 hover:text-green-700 transition"
                        >
                            <span>{item.icon}</span>

                            <span className="font-medium">
                                {item.name}
                            </span>
                        </a>
                    ))}
                </nav>

                <div className="p-4 border-t">
                    <LogoutButton />
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 md:ml-64 p-5 md:p-8">

                {/* Header */}
                <header
                    id="overview"
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 scroll-mt-6"
                >
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                            Welcome, {studentName}
                        </h1>

                        <p className="text-gray-500 mt-1">
                            Manage and track your campus complaints.
                        </p>
                    </div>

                    <div className="bg-white rounded-xl px-4 py-3 shadow-sm">
                        <p className="text-sm text-gray-500">
                            Account Type
                        </p>

                        <p className="font-semibold text-green-700">
                            Student
                        </p>
                    </div>
                </header>

                {/* Dashboard Overview */}
                 {/* Dashboard Overview */}
<section className="mb-10">

    <h2 className="text-xl font-bold text-gray-800 mb-5">
        Dashboard Overview
    </h2>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

        {/* Total Complaints */}
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500">

            <p className="text-gray-500">
                Total Complaints
            </p>

            <h3 className="text-3xl font-bold text-gray-800 mt-2">
                {complaintsLoading ? "..." : complaintStats.total}
            </h3>

        </div>

        {/* Pending Complaints */}
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-yellow-500">

            <p className="text-gray-500">
                Pending Complaints
            </p>

            <h3 className="text-3xl font-bold text-gray-800 mt-2">
                {complaintsLoading ? "..." : complaintStats.pending}
            </h3>

        </div>

        {/* Resolved Complaints */}
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500">

            <p className="text-gray-500">
                Resolved Complaints
            </p>

            <h3 className="text-3xl font-bold text-gray-800 mt-2">
                {complaintsLoading ? "..." : complaintStats.resolved}
            </h3>

        </div>

    </div>

</section>

                {/* My Complaints / Complaint Details */}
                <section
                    id="my-complaints"
                    className="mb-10 scroll-mt-24"
                >
                    {selectedComplaintId ? (
                        <ComplaintDetails
                            complaintId={selectedComplaintId}
                            onBack={() => setSelectedComplaintId(null)}
                        />
                    ) : (
                        <MyComplaints
                            onViewDetails={openComplaint}
                        />
                    )}
                </section>

                {/* Create Complaint */}
                <section
                    id="create"
                    className="mb-10 scroll-mt-24"
                >
                    <CreateComplaint />
                </section>

                {/* Notifications */}
                <section
                    id="notifications"
                    className="mb-10 scroll-mt-24"
                >
                    <NotificationSection
                        onViewComplaint={openComplaint}
                    />
                </section>

                {/* Student Profile */}
                <section
                    id="profile"
                    className="mb-10 scroll-mt-24"
                >
                    <div className="bg-white rounded-xl shadow-sm p-6">

                        <h2 className="text-xl font-bold text-gray-800 mb-5">
                            My Profile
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
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                <div>
                                    <p className="text-sm text-gray-500">
                                        Student ID
                                    </p>

                                    <p className="font-semibold text-gray-800 mt-1">
                                        {profile.id}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-gray-500">
                                        Full Name
                                    </p>

                                    <p className="font-semibold text-gray-800 mt-1">
                                        {profile.name}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-gray-500">
                                        Email Address
                                    </p>

                                    <p className="font-semibold text-gray-800 mt-1">
                                        {profile.email}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-gray-500">
                                        Role
                                    </p>

                                    <p className="font-semibold text-green-700 mt-1">
                                        {profile.role}
                                    </p>
                                </div>

                            </div>
                        ) : null}

                    </div>
                </section>

                {/* Footer */}
                <footer className="text-center text-gray-400 text-sm py-5">
                    © 2026 CampusConnect. All rights reserved.
                </footer>

            </main>
        </div>
    );
}

export default StudentDashboard;
