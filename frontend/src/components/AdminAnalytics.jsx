
import React, { useEffect, useState } from "react";
import { getComplaintAnalytics } from "../services/complaintService";

function AnalyticsChart({ title, data, type = "bar" }) {
    const entries = Object.entries(data || {});
    const maxValue = Math.max(...entries.map(([, value]) => value), 1);

    if (entries.length === 0) {
        return (
            <div className="bg-white border rounded-xl p-6">
                <h3 className="text-lg font-bold mb-4">{title}</h3>
                <p className="text-gray-500">No data available.</p>
            </div>
        );
    }

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-6">
                {title}
            </h3>

            <div className="space-y-5">
                {entries.map(([label, value]) => {
                    const percentage = (value / maxValue) * 100;

                    return (
                        <div key={label}>
                            <div className="flex justify-between mb-2">
                                <span className="text-sm font-medium text-gray-700 capitalize">
                                    {label.replaceAll("_", " ").toLowerCase()}
                                </span>

                                <span className="text-sm font-semibold text-gray-800">
                                    {value}
                                </span>
                            </div>

                            <div className="w-full bg-gray-100 rounded-full h-3">
                                <div
                                    className="bg-gray-800 h-3 rounded-full transition-all duration-500"
                                    style={{ width: `${percentage}%` }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>

            <p className="text-xs text-gray-400 mt-5">
                {type === "category"
                    ? "Complaint count by category"
                    : type === "severity"
                    ? "Complaint count by severity"
                    : "Complaint count by status"}
            </p>
        </div>
    );
}

function AdminAnalytics() {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getComplaintAnalytics();

            if (response?.success) {
                setAnalytics(response.data);
            } else {
                setError("Unable to load complaint analytics.");
            }
        } catch (err) {
            console.error("Analytics error:", err);
            setError("Failed to load analytics. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, []);

    if (loading) {
        return (
            <div className="p-6 text-gray-600">
                Loading complaint analytics...
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <p className="text-red-600 mb-3">{error}</p>

                <button
                    onClick={fetchAnalytics}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-100"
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
                        Complaint Analytics
                    </h2>

                    <p className="text-gray-500 mt-1">
                        Analyze complaints across different categories
                    </p>
                </div>

                <button
                    onClick={fetchAnalytics}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-100"
                >
                    Refresh
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <AnalyticsChart
                    title="Status Distribution"
                    data={analytics?.statusDistribution}
                />

                <AnalyticsChart
                    title="Severity Distribution"
                    data={analytics?.severityDistribution}
                    type="severity"
                />

                <div className="lg:col-span-2">
                    <AnalyticsChart
                        title="Category-wise Complaints"
                        data={analytics?.categoryDistribution}
                        type="category"
                    />
                </div>
            </div>
        </section>
    );
}

export default AdminAnalytics;
