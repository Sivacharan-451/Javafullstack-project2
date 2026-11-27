
import { useState } from "react";
import { updateComplaintStatus } from "../services/complaintService";

function StaffStatusUpdate({ complaint, onUpdated }) {
    const [status, setStatus] = useState(complaint.status);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleUpdate = async () => {
        try {
            setLoading(true);
            setMessage("");
            setError("");

            const response = await updateComplaintStatus(
                complaint.id,
                status
            );

            const updatedComplaint = response.data ?? response;

            setMessage("Complaint status updated successfully.");

            if (onUpdated) {
                onUpdated(updatedComplaint);
            }
        } catch (err) {
            console.error("Status update error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update complaint status."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mt-5 border-t pt-4">
            <h4 className="font-semibold text-gray-700 mb-3">
                Update Complaint Status
            </h4>

            <div className="flex flex-wrap gap-3">
                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    disabled={loading}
                    className="border border-gray-300 rounded-lg px-3 py-2 flex-1"
                >
                    <option value="OPEN">Open</option>
                    <option value="ASSIGNED">Assigned</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                </select>

                <button
                    onClick={handleUpdate}
                    disabled={loading || status === complaint.status}
                    className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
                >
                    {loading ? "Updating..." : "Update Status"}
                </button>
            </div>

            {message && (
                <p className="text-green-600 text-sm mt-3">
                    {message}
                </p>
            )}

            {error && (
                <p className="text-red-600 text-sm mt-3">
                    {error}
                </p>
            )}
        </div>
    );
}

export default StaffStatusUpdate;
