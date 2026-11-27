
import { useEffect, useMemo, useState } from "react";

import {
    getAllComplaints,
    updateComplaintStatus
} from "../services/complaintService";

function AdminComplaints() {
    const [complaints, setComplaints] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        fetchComplaints();
    }, []);

    const fetchComplaints = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAllComplaints();
            const result = response.data ?? response;

            const list = Array.isArray(result)
                ? result
                : result.content ?? [];

            setComplaints(list);
        } catch (err) {
            console.error("Admin complaints error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load complaints."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (complaintId, newStatus) => {
        try {
            setUpdatingId(complaintId);
            setError("");
            setSuccess("");

            await updateComplaintStatus(complaintId, newStatus);

            setComplaints((previous) =>
                previous.map((complaint) =>
                    complaint.id === complaintId
                        ? { ...complaint, status: newStatus }
                        : complaint
                )
            );

            setSuccess(
                `Complaint #${complaintId} status updated successfully.`
            );
        } catch (err) {
            console.error("Status update error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update complaint status."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredComplaints = useMemo(() => {
        return complaints.filter((complaint) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                String(complaint.id ?? "")
                    .toLowerCase()
                    .includes(searchText) ||
                (complaint.title ?? "")
                    .toLowerCase()
                    .includes(searchText) ||
                (complaint.category ?? "")
                    .toLowerCase()
                    .includes(searchText);

            const matchesStatus =
                statusFilter === "ALL" ||
                complaint.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [complaints, search, statusFilter]);

    return (
        <section className="bg-white p-6 rounded-xl shadow-sm">

            {/* Header */}
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                        All Complaints
                    </h2>

                    <p className="text-gray-500 mt-1">
                        Monitor and manage all student complaints.
                    </p>
                </div>

                <button
                    onClick={fetchComplaints}
                    disabled={loading}
                    className="bg-purple-600 text-white px-5 py-2 rounded-lg hover:bg-purple-700 disabled:bg-gray-400"
                >
                    {loading ? "Refreshing..." : "Refresh"}
                </button>
            </div>

            {/* Messages */}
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

            {/* Search and Filter */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">

                <input
                    type="text"
                    placeholder="Search by ID, title or category..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border border-gray-300 rounded-lg px-4 py-3 w-full"
                />

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="border border-gray-300 rounded-lg px-4 py-3 w-full"
                >
                    <option value="ALL">All Statuses</option>
                    <option value="OPEN">Open</option>
                    <option value="ASSIGNED">Assigned</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                </select>

            </div>

            <p className="text-sm text-gray-500 mb-4">
                Showing {filteredComplaints.length} complaints
                from the currently loaded page.
            </p>

            {/* Complaint List */}
            {loading ? (
                <p className="py-6 text-gray-500">
                    Loading complaints...
                </p>
            ) : filteredComplaints.length === 0 ? (
                <div className="text-center py-10">
                    <h3 className="font-semibold text-lg">
                        No Complaints Found
                    </h3>

                    <p className="text-gray-500 mt-2">
                        Try changing your search or status filter.
                    </p>
                </div>
            ) : (

                <div className="space-y-5">

                    {filteredComplaints.map((complaint) => (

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

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 text-sm text-gray-600">

                                <p>
                                    <strong>Category:</strong>{" "}
                                    {complaint.category}
                                </p>

                                <p>
                                    <strong>Severity:</strong>{" "}
                                    {complaint.severity}
                                </p>

                                <p>
                                    <strong>Created:</strong>{" "}
                                    {complaint.createdAt
                                        ? new Date(
                                            complaint.createdAt
                                        ).toLocaleString()
                                        : "—"}
                                </p>

                            </div>

                            {/* Status Management */}
                            <div className="mt-5 border-t pt-4">

                                <label className="block font-medium text-gray-700 mb-2">
                                    Update Complaint Status
                                </label>

                                <div className="flex flex-wrap gap-3">

                                    <select
                                        value={complaint.status}
                                        disabled={updatingId === complaint.id}
                                        onChange={(e) =>
                                            handleStatusChange(
                                                complaint.id,
                                                e.target.value
                                            )
                                        }
                                        className="border border-gray-300 rounded-lg px-4 py-2 flex-1 min-w-48"
                                    >
                                        <option value="OPEN">Open</option>
                                        <option value="ASSIGNED">Assigned</option>
                                        <option value="IN_PROGRESS">
                                            In Progress
                                        </option>
                                        <option value="RESOLVED">
                                            Resolved
                                        </option>
                                        <option value="CLOSED">Closed</option>
                                    </select>

                                    {updatingId === complaint.id && (
                                        <span className="text-sm text-gray-500 py-2">
                                            Updating...
                                        </span>
                                    )}

                                </div>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </section>
    );
}

export default AdminComplaints;
