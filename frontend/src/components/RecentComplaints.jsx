
import React, { useEffect, useState } from "react";
import { getAllComplaints } from "../services/complaintService";

function RecentComplaints() {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchRecentComplaints = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAllComplaints();

            // Backend returns ApiResponse<Page<Complaint>>
            const pageData = response?.data;

            const recentList = Array.isArray(pageData)
                ? pageData
                : pageData?.content ?? [];

            setComplaints(recentList.slice(0, 5));

        } catch (err) {
            console.error("Recent complaints error:", err);
            setError("Unable to load recent complaints.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecentComplaints();
    }, []);

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const getStatusStyle = (status) => {
        const styles = {
            OPEN: "bg-yellow-100 text-yellow-800",
            ASSIGNED: "bg-blue-100 text-blue-800",
            IN_PROGRESS: "bg-purple-100 text-purple-800",
            RESOLVED: "bg-green-100 text-green-800",
            CLOSED: "bg-gray-200 text-gray-700"
        };

        return styles[status] || "bg-gray-100 text-gray-700";
    };

    if (loading) {
        return (
            <div className="p-6 text-gray-600">
                Loading recent complaints...
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <p className="text-red-600 mb-3">{error}</p>

                <button
                    onClick={fetchRecentComplaints}
                    className="border px-4 py-2 rounded-lg hover:bg-gray-100"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <section className="bg-white border border-gray-200 rounded-xl p-6 mt-6 shadow-sm">

            <div className="flex justify-between items-center mb-5">
                <div>
                    <h2 className="text-xl font-bold text-gray-800">
                        Recent Complaints
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                        Latest submitted complaints
                    </p>
                </div>

                <button
                    onClick={fetchRecentComplaints}
                    className="border border-gray-300 px-3 py-2 rounded-lg text-sm hover:bg-gray-100"
                >
                    Refresh
                </button>
            </div>

            {complaints.length === 0 ? (
                <p className="text-gray-500 py-6 text-center">
                    No complaints available.
                </p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b text-gray-500 text-sm">
                                <th className="py-3 px-3">ID</th>
                                <th className="py-3 px-3">Title</th>
                                <th className="py-3 px-3">Category</th>
                                <th className="py-3 px-3">Severity</th>
                                <th className="py-3 px-3">Status</th>
                                <th className="py-3 px-3">Created</th>
                            </tr>
                        </thead>

                        <tbody>
                            {complaints.map((complaint) => (
                                <tr
                                    key={complaint.id}
                                    className="border-b last:border-0 hover:bg-gray-50"
                                >
                                    <td className="py-3 px-3 font-medium">
                                        #{complaint.id}
                                    </td>

                                    <td className="py-3 px-3">
                                        {complaint.title}
                                    </td>

                                    <td className="py-3 px-3">
                                        {complaint.category}
                                    </td>

                                    <td className="py-3 px-3">
                                        {complaint.severity}
                                    </td>

                                    <td className="py-3 px-3">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(complaint.status)}`}>
                                            {complaint.status?.replaceAll("_", " ")}
                                        </span>
                                    </td>

                                    <td className="py-3 px-3 text-sm text-gray-600">
                                        {formatDate(complaint.createdAt)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}

export default RecentComplaints;
