
import { useEffect, useState } from "react";

import LogoutButton from "../components/LogoutButton";
import ComplaintDetails from "../components/ComplaintDetails";
import StaffStatusUpdate from "../components/StaffStatusUpdate";
import NotificationSection from "../components/NotificationSection";

import { getMyProfile } from "../services/userService";
import { getAssignedComplaints } from "../services/complaintService";

function StaffDashboard() {
    const [activeSection, setActiveSection] = useState("dashboard");

    const [profile, setProfile] = useState(null);
    const [complaints, setComplaints] = useState([]);

    const [selectedComplaintId, setSelectedComplaintId] = useState(null);

    const [profileLoading, setProfileLoading] = useState(true);
    const [complaintsLoading, setComplaintsLoading] = useState(false);

    const [profileError, setProfileError] = useState("");
    const [complaintsError, setComplaintsError] = useState("");

    useEffect(() => {
        fetchProfile();
        fetchAssignedComplaints();
    }, []);

    const fetchProfile = async () => {
        try {
            setProfileLoading(true);
            setProfileError("");

            const response = await getMyProfile();
            setProfile(response.data);

        } catch (error) {
            console.error(error);
            setProfileError("Unable to load staff profile.");
        } finally {
            setProfileLoading(false);
        }
    };

    const fetchAssignedComplaints = async () => {
        try {
            setComplaintsLoading(true);
            setComplaintsError("");

            const response = await getAssignedComplaints();
            const result = response.data ?? response;

            setComplaints(
                Array.isArray(result)
                    ? result
                    : result.content ?? []
            );

        } catch (error) {
            console.error(error);

            setComplaintsError(
                error.response?.data?.message ||
                "Unable to load assigned complaints."
            );
        } finally {
            setComplaintsLoading(false);
        }
    };

    const handleStatusUpdated = (updatedComplaint) => {
        setComplaints((previous) =>
            previous.map((item) =>
                item.id === updatedComplaint.id
                    ? { ...item, ...updatedComplaint }
                    : item
            )
        );
    };

    const pendingCount = complaints.filter(
        (item) => item.status !== "RESOLVED"
    ).length;

    const resolvedCount = complaints.filter(
        (item) => item.status === "RESOLVED"
    ).length;

    // Open the exact complaint from a notification or complaint card
    const openComplaint = (complaintId) => {
        setSelectedComplaintId(complaintId);
        setActiveSection("complaints");
    };

    const closeComplaint = () => {
        setSelectedComplaintId(null);
        fetchAssignedComplaints();
    };

    const changeSection = (section) => {
        setActiveSection(section);
        setSelectedComplaintId(null);

        if (section === "complaints" || section === "dashboard") {
            fetchAssignedComplaints();
        }
    };

    const menuItems = [
        { id: "dashboard", label: "Dashboard" },
        { id: "complaints", label: "Assigned Complaints" },
        { id: "notifications", label: "Notifications" },
        { id: "profile", label: "My Profile" }
    ];

    return (
        <div className="min-h-screen bg-gray-100 flex">

            {/* Sidebar */}
            <aside className="w-64 bg-white shadow-md p-6">

                <h2 className="text-2xl font-bold text-blue-700 mb-10">
                    CampusConnect
                </h2>

                <nav className="space-y-3">

                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => changeSection(item.id)}
                            className={`w-full text-left px-4 py-3 rounded-lg font-medium ${
                                activeSection === item.id
                                    ? "bg-blue-600 text-white"
                                    : "text-gray-700 hover:bg-gray-100"
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}

                </nav>

                <div className="mt-10">
                    <LogoutButton />
                </div>

            </aside>

            {/* Main Content */}
            <main className="flex-1 p-8">

                {/* Header */}
                <header className="flex justify-between items-center mb-8">

                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">
                            Staff Dashboard
                        </h1>

                        <p className="text-gray-500 mt-1">
                            Welcome, {profile?.name || "Staff Member"}
                        </p>
                    </div>

                    <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg font-medium">
                        Staff Account
                    </span>

                </header>

                {/* Dashboard */}
                {activeSection === "dashboard" && (

                    <section>

                        <h2 className="text-xl font-semibold mb-5">
                            Dashboard Overview
                        </h2>

                        {complaintsError && (
                            <p className="text-red-600 mb-4">
                                {complaintsError}
                            </p>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                            <div className="bg-white p-6 rounded-xl shadow-sm">
                                <p className="text-gray-500">
                                    Assigned Complaints
                                </p>

                                <h3 className="text-3xl font-bold mt-3">
                                    {complaintsLoading ? "..." : complaints.length}
                                </h3>
                            </div>

                            <div className="bg-white p-6 rounded-xl shadow-sm">
                                <p className="text-gray-500">
                                    Pending Complaints
                                </p>

                                <h3 className="text-3xl font-bold mt-3">
                                    {complaintsLoading ? "..." : pendingCount}
                                </h3>
                            </div>

                            <div className="bg-white p-6 rounded-xl shadow-sm">
                                <p className="text-gray-500">
                                    Resolved Complaints
                                </p>

                                <h3 className="text-3xl font-bold mt-3">
                                    {complaintsLoading ? "..." : resolvedCount}
                                </h3>
                            </div>

                        </div>

                    </section>
                )}

                {/* Assigned Complaints */}
                {activeSection === "complaints" && (

                    <section>

                        {selectedComplaintId ? (

                            <div>
                                <button
                                    onClick={closeComplaint}
                                    className="mb-5 bg-gray-800 text-white px-5 py-2 rounded-lg"
                                >
                                    Back to Complaints
                                </button>

                                <ComplaintDetails
                                    complaintId={selectedComplaintId}
                                />
                            </div>

                        ) : (

                            <>
                                <div className="flex justify-between items-center mb-6">

                                    <h2 className="text-xl font-semibold">
                                        Assigned Complaints
                                    </h2>

                                    <button
                                        onClick={fetchAssignedComplaints}
                                        className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                                    >
                                        Refresh
                                    </button>

                                </div>

                                {complaintsLoading ? (
                                    <p>Loading complaints...</p>
                                ) : complaintsError ? (
                                    <p className="text-red-600">
                                        {complaintsError}
                                    </p>
                                ) : complaints.length === 0 ? (
                                    <div className="bg-white p-8 rounded-xl text-center">
                                        <h3 className="text-lg font-semibold">
                                            No Assigned Complaints
                                        </h3>

                                        <p className="text-gray-500 mt-2">
                                            Complaints assigned to you will appear here.
                                        </p>
                                    </div>
                                ) : (

                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

                                        {complaints.map((complaint) => (

                                            <div
                                                key={complaint.id}
                                                className="bg-white p-6 rounded-xl shadow-sm"
                                            >

                                                <div className="flex justify-between gap-3">
                                                    <h3 className="text-lg font-semibold">
                                                        {complaint.title}
                                                    </h3>

                                                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                                                        {complaint.status}
                                                    </span>
                                                </div>

                                                <p className="text-gray-600 mt-3">
                                                    {complaint.description}
                                                </p>

                                                <div className="mt-4 space-y-2 text-sm text-gray-500">
                                                    <p>
                                                        <strong>ID:</strong> {complaint.id}
                                                    </p>

                                                    <p>
                                                        <strong>Category:</strong> {complaint.category}
                                                    </p>

                                                    <p>
                                                        <strong>Severity:</strong> {complaint.severity}
                                                    </p>
                                                </div>

                                                <StaffStatusUpdate
                                                    complaint={complaint}
                                                    onUpdated={handleStatusUpdated}
                                                />

                                                <button
                                                    onClick={() => openComplaint(complaint.id)}
                                                    className="mt-4 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
                                                >
                                                    View Details
                                                </button>

                                            </div>
                                        ))}

                                    </div>
                                )}

                            </>
                        )}

                    </section>
                )}

                {/* Notifications */}
                {activeSection === "notifications" && (
                    <NotificationSection
                        onViewComplaint={openComplaint}
                    />
                )}

                {/* Profile */}
                {activeSection === "profile" && (

                    <section className="bg-white p-6 rounded-xl shadow-sm">

                        <h2 className="text-xl font-semibold mb-6">
                            My Profile
                        </h2>

                        {profileLoading ? (
                            <p>Loading profile...</p>
                        ) : profileError ? (
                            <p className="text-red-600">{profileError}</p>
                        ) : profile ? (

                            <div className="space-y-5">

                                <p>
                                    <strong>Name:</strong> {profile.name}
                                </p>

                                <p>
                                    <strong>Email:</strong> {profile.email}
                                </p>

                                <p>
                                    <strong>Role:</strong> {profile.role}
                                </p>

                                <p>
                                    <strong>User ID:</strong> {profile.id}
                                </p>

                            </div>

                        ) : (
                            <p>No profile information available.</p>
                        )}

                    </section>
                )}

            </main>

        </div>
    );
}

export default StaffDashboard;
