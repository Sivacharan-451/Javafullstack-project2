
import React, { useEffect, useState } from "react";
import { getComplaintStatistics } from "../services/complaintService";

function AdminStatistics() {
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchStatistics = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getComplaintStatistics();

            if (response.success) {
                setStatistics(response.data);
            } else {
                setError("Unable to load complaint statistics.");
            }
        } catch (err) {
            console.error("Statistics error:", err);
            setError("Failed to load statistics. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStatistics();
    }, []);

    const cards = [
        {
            title: "Total Complaints",
            value: statistics?.totalComplaints,
            icon: "📋"
        },
        {
            title: "Open",
            value: statistics?.openComplaints,
            icon: "🔓"
        },
        {
            title: "Assigned",
            value: statistics?.assignedComplaints,
            icon: "👤"
        },
        {
            title: "In Progress",
            value: statistics?.inProgressComplaints,
            icon: "⏳"
        },
        {
            title: "Resolved",
            value: statistics?.resolvedComplaints,
            icon: "✅"
        },
        {
            title: "Closed",
            value: statistics?.closedComplaints,
            icon: "🔒"
        }
    ];

    if (loading) {
        return (
            <div className="p-6 text-gray-600">
                Loading dashboard statistics...
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <p className="text-red-600 mb-3">{error}</p>

                <button
                    onClick={fetchStatistics}
                    className="bg-gray-800 text-white px-4 py-2 rounded-lg"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <section className="p-4">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                        Dashboard Overview
                    </h2>
                    <p className="text-gray-500 mt-1">
                        Current complaint statistics
                    </p>
                </div>

                <button
                    onClick={fetchStatistics}
                    className="border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-100"
                >
                    Refresh
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {cards.map((card) => (
                    <div
                        key={card.title}
                        className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm"
                    >
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-gray-500 text-sm">
                                    {card.title}
                                </p>

                                <h3 className="text-3xl font-bold text-gray-800 mt-2">
                                    {card.value ?? 0}
                                </h3>
                            </div>

                            <span className="text-3xl">
                                {card.icon}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default AdminStatistics;
