
import { useEffect, useState } from "react";
import { getMyComplaints } from "../services/complaintService";

function MyComplaints({ onViewDetails }) {
    const [complaints, setComplaints] = useState([]);
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchComplaints = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getMyComplaints();

            if (response.success) {
                setComplaints(response.data || []);
            } else {
                setError(response.message || "Unable to load complaints.");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load complaints."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchComplaints();
    }, []);

    const statuses = [
        "ALL",
        ...new Set(
            complaints
                .map((complaint) => complaint.status)
                .filter(Boolean)
        )
    ];

    const filteredComplaints =
        selectedStatus === "ALL"
            ? complaints
            : complaints.filter(
                (complaint) => complaint.status === selectedStatus
            );

    const statusColors = {
        OPEN: "bg-blue-100 text-blue-700",
        PENDING: "bg-yellow-100 text-yellow-700",
        ASSIGNED: "bg-purple-100 text-purple-700",
        IN_PROGRESS: "bg-orange-100 text-orange-700",
        RESOLVED: "bg-green-100 text-green-700",
        CLOSED: "bg-gray-200 text-gray-700",
        REJECTED: "bg-red-100 text-red-700"
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <section id="my-complaints" className="scroll-mt-24">

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

                <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                        My Complaints
                    </h2>

                    <p className="text-gray-500 mt-1">
                        View and track your submitted complaints.
                    </p>
                </div>

                <button
                    onClick={fetchComplaints}
                    disabled={loading}
                    className="px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                    {loading ? "Refreshing..." : "Refresh"}
                </button>

            </div>

            {/* Status Filters */}
            <div className="flex flex-wrap gap-2 mb-6">

                {statuses.map((status) => (
                    <button
                        key={status}
                        onClick={() => setSelectedStatus(status)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium ${
                            selectedStatus === status
                                ? "bg-green-600 text-white"
                                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                        }`}
                    >
                        {status === "ALL"
                            ? "All"
                            : status.replaceAll("_", " ")}
                    </button>
                ))}

            </div>

            {/* Loading */}
            {loading && (
                <div className="bg-white rounded-xl p-8 text-center text-gray-500">
                    Loading your complaints...
                </div>
            )}

            {/* Error */}
            {!loading && error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-5">
                    <p className="text-red-700">{error}</p>

                    <button
                        onClick={fetchComplaints}
                        className="mt-3 text-red-700 font-semibold underline"
                    >
                        Try again
                    </button>
                </div>
            )}

            {/* Empty State */}
            {!loading && !error && complaints.length === 0 && (
                <div className="bg-white rounded-xl border p-10 text-center">
                    <h3 className="text-lg font-semibold text-gray-700">
                        No complaints yet
                    </h3>

                    <p className="text-gray-500 mt-2">
                        Your submitted complaints will appear here.
                    </p>
                </div>
            )}

            {/* No Filter Results */}
            {!loading && !error &&
                complaints.length > 0 &&
                filteredComplaints.length === 0 && (
                    <div className="bg-white rounded-xl p-8 text-center text-gray-500">
                        No complaints found with this status.
                    </div>
                )}

            {/* Complaint Cards */}
            {!loading && !error && filteredComplaints.length > 0 && (

                <div className="space-y-4">

                    {filteredComplaints.map((complaint) => (

                        <div
                            key={complaint.id}
                            className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition"
                        >

                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">

                                <div>
                                    <p className="text-sm text-gray-400">
                                        Complaint #{complaint.id}
                                    </p>

                                    <h3 className="text-lg font-bold text-gray-800 mt-1">
                                        {complaint.title}
                                    </h3>
                                </div>

                                <span
                                    className={`px-3 py-1 rounded-full text-xs font-semibold w-fit ${
                                        statusColors[complaint.status] ||
                                        "bg-gray-100 text-gray-700"
                                    }`}
                                >
                                    {complaint.status?.replaceAll("_", " ") || "UNKNOWN"}
                                </span>

                            </div>

                            <p className="text-gray-600 mt-3">
                                {complaint.description}
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-4 border-t border-gray-100">

                                <div>
                                    <p className="text-xs text-gray-400">
                                        Category
                                    </p>
                                    <p className="font-medium text-gray-700">
                                        {complaint.category || "—"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-400">
                                        Severity
                                    </p>
                                    <p className="font-medium text-gray-700">
                                        {complaint.severity || "—"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-400">
                                        Submitted On
                                    </p>
                                    <p className="font-medium text-gray-700">
                                        {formatDate(complaint.createdAt)}
                                    </p>
                                </div>

                            </div>

                            <div className="mt-5 pt-4 border-t">
                                <button
                                    onClick={() => onViewDetails(complaint.id)}
                                    className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                                >
                                    View Details →
                                </button>
                            </div>

                        </div>

                    ))}

                </div>
            )}

        </section>
    );
}

export default MyComplaints;
