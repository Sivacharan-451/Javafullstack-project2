
import { useEffect, useState } from "react";

import { getAllComplaints, assignComplaint } from "../services/complaintService";
import { getAllUsers } from "../services/userService";

function AdminAssignment() {
    const [complaints, setComplaints] = useState([]);
    const [staffMembers, setStaffMembers] = useState([]);
    const [selectedStaff, setSelectedStaff] = useState({});

    const [loading, setLoading] = useState(true);
    const [assigningId, setAssigningId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [complaintResponse, userResponse] = await Promise.all([
                getAllComplaints(),
                getAllUsers()
            ]);

            const complaintResult =
                complaintResponse.data ?? complaintResponse;

            const complaintList = Array.isArray(complaintResult)
                ? complaintResult
                : complaintResult.content ?? [];

            const userResult = userResponse.data ?? userResponse;

            const users = Array.isArray(userResult)
                ? userResult
                : [];

            setComplaints(complaintList);

            setStaffMembers(
                users.filter((user) => user.role === "STAFF")
            );

        } catch (err) {
            console.error("Assignment data error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load complaints or staff members."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async (complaintId) => {
        const staffId = selectedStaff[complaintId];

        if (!staffId) {
            setError("Please select a staff member.");
            return;
        }

        try {
            setAssigningId(complaintId);
            setError("");
            setSuccess("");

            await assignComplaint(complaintId, staffId);

            const staff = staffMembers.find(
                (member) => String(member.id) === String(staffId)
            );

            setSuccess(
                `Complaint #${complaintId} assigned to ${staff?.name || "staff member"} successfully.`
            );

            await fetchData();

        } catch (err) {
            console.error("Assignment error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to assign complaint."
            );
        } finally {
            setAssigningId(null);
        }
    };

    if (loading) {
        return <p className="text-gray-600">Loading assignment data...</p>;
    }

    return (
        <section className="bg-white p-6 rounded-xl shadow-sm">

            <div className="flex justify-between items-center gap-4 mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                        Assign Complaints
                    </h2>

                    <p className="text-gray-500 mt-1">
                        Assign student complaints to staff members.
                    </p>
                </div>

                <button
                    onClick={fetchData}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
                >
                    Refresh
                </button>
            </div>

            {error && (
                <p className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
                    {error}
                </p>
            )}

            {success && (
                <p className="bg-green-50 text-green-700 p-3 rounded-lg mb-4">
                    {success}
                </p>
            )}

            {staffMembers.length === 0 ? (
                <div className="bg-gray-50 p-5 rounded-lg mb-5">
                    <p className="font-semibold">
                        No staff members found.
                    </p>
                    <p className="text-gray-500 text-sm mt-1">
                        Register a user with the STAFF role before assigning complaints.
                    </p>
                </div>
            ) : null}

            {complaints.length === 0 ? (
                <p className="text-gray-500 py-6">
                    No complaints available.
                </p>
            ) : (
                <div className="space-y-5">

                    {complaints.map((complaint) => (

                        <div
                            key={complaint.id}
                            className="border border-gray-200 rounded-xl p-5"
                        >

                            <div className="flex flex-wrap justify-between gap-3">

                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">
                                        {complaint.title}
                                    </h3>

                                    <p className="text-sm text-gray-500 mt-1">
                                        Complaint ID: {complaint.id}
                                    </p>
                                </div>

                                <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm h-fit">
                                    {complaint.status}
                                </span>

                            </div>

                            <p className="text-gray-600 mt-3">
                                {complaint.description}
                            </p>

                            <div className="mt-4 text-sm text-gray-500">
                                <p>
                                    <strong>Category:</strong> {complaint.category}
                                </p>

                                <p>
                                    <strong>Severity:</strong> {complaint.severity}
                                </p>
                            </div>

                            <div className="mt-5 flex flex-wrap gap-3">

                                <select
                                    value={selectedStaff[complaint.id] || ""}
                                    onChange={(e) =>
                                        setSelectedStaff((previous) => ({
                                            ...previous,
                                            [complaint.id]: e.target.value
                                        }))
                                    }
                                    disabled={staffMembers.length === 0}
                                    className="border border-gray-300 rounded-lg px-4 py-2 flex-1 min-w-48"
                                >
                                    <option value="">
                                        Select Staff Member
                                    </option>

                                    {staffMembers.map((staff) => (
                                        <option
                                            key={staff.id}
                                            value={staff.id}
                                        >
                                            {staff.name} ({staff.email})
                                        </option>
                                    ))}
                                </select>

                                <button
                                    onClick={() => handleAssign(complaint.id)}
                                    disabled={
                                        !selectedStaff[complaint.id] ||
                                        assigningId === complaint.id ||
                                        staffMembers.length === 0
                                    }
                                    className="bg-purple-600 text-white px-5 py-2 rounded-lg hover:bg-purple-700 disabled:bg-gray-400"
                                >
                                    {assigningId === complaint.id
                                        ? "Assigning..."
                                        : "Assign Complaint"}
                                </button>

                            </div>

                        </div>

                    ))}

                </div>
            )}

        </section>
    );
}

export default AdminAssignment;
