
import { useEffect, useState } from "react";

import {
    getComplaintById,
    getComplaintComments,
    addComplaintComment
} from "../services/complaintService";

import AttachmentSection from "./AttachmentSection";

function ComplaintDetails({ complaintId, onBack }) {
    const [complaint, setComplaint] = useState(null);
    const [comments, setComments] = useState([]);
    const [message, setMessage] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [commentError, setCommentError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchDetails = async () => {
        try {
            setLoading(true);
            setError("");

            const [complaintResponse, commentsResponse] =
                await Promise.all([
                    getComplaintById(complaintId),
                    getComplaintComments(complaintId)
                ]);

            if (!complaintResponse.success) {
                throw new Error(
                    complaintResponse.message ||
                    "Unable to load complaint."
                );
            }

            if (!commentsResponse.success) {
                throw new Error(
                    commentsResponse.message ||
                    "Unable to load comments."
                );
            }

            setComplaint(complaintResponse.data);
            setComments(commentsResponse.data || []);

        } catch (err) {
            console.error("Complaint details error:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to load complaint details."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDetails();
    }, [complaintId]);

    const handleAddComment = async (e) => {
        e.preventDefault();

        if (!message.trim()) {
            setCommentError("Please enter a comment.");
            return;
        }

        if (message.trim().length > 2000) {
            setCommentError("Comment cannot exceed 2000 characters.");
            return;
        }

        try {
            setSubmitting(true);
            setCommentError("");
            setSuccess("");

            const response = await addComplaintComment(
                complaintId,
                message.trim()
            );

            if (response.success) {
                setComments((previous) => [
                    ...previous,
                    response.data
                ]);

                setMessage("");
                setSuccess("Comment added successfully.");
            } else {
                setCommentError(
                    response.message || "Unable to add comment."
                );
            }

        } catch (err) {
            setCommentError(
                err.response?.data?.message ||
                "Failed to add comment."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const statusColors = {
        OPEN: "bg-blue-100 text-blue-700",
        PENDING: "bg-yellow-100 text-yellow-700",
        ASSIGNED: "bg-purple-100 text-purple-700",
        IN_PROGRESS: "bg-orange-100 text-orange-700",
        RESOLVED: "bg-green-100 text-green-700",
        CLOSED: "bg-gray-200 text-gray-700",
        REJECTED: "bg-red-100 text-red-700"
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl p-8 text-center text-gray-500">
                Loading complaint details...
            </div>
        );
    }

    if (error || !complaint) {
        return (
            <div className="bg-white rounded-xl p-6">

                <button
                    type="button"
                    onClick={onBack}
                    className="text-green-700 font-semibold mb-4"
                >
                    ← Back to My Complaints
                </button>

                <p className="text-red-600">
                    {error || "Complaint not found."}
                </p>

                <button
                    type="button"
                    onClick={fetchDetails}
                    className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg"
                >
                    Try Again
                </button>

            </div>
        );
    }

    return (
        <section className="space-y-6">

            {/* Back Button */}
            <button
                type="button"
                onClick={onBack}
                className="text-green-700 font-semibold hover:underline"
            >
                ← Back to My Complaints
            </button>

            {/* Complaint Details */}
            <div className="bg-white rounded-xl shadow-sm p-6">

                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">

                    <div>
                        <p className="text-sm text-gray-400">
                            Complaint #{complaint.id}
                        </p>

                        <h2 className="text-2xl font-bold text-gray-800 mt-2">
                            {complaint.title}
                        </h2>
                    </div>

                    <span
                        className={`px-4 py-2 rounded-full text-sm font-semibold w-fit ${
                            statusColors[complaint.status] ||
                            "bg-gray-100 text-gray-700"
                        }`}
                    >
                        {complaint.status?.replaceAll("_", " ") || "UNKNOWN"}
                    </span>

                </div>

                <div className="mt-6">

                    <h3 className="font-semibold text-gray-700 mb-2">
                        Description
                    </h3>

                    <p className="text-gray-600 whitespace-pre-wrap">
                        {complaint.description}
                    </p>

                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-6 pt-5 border-t">

                    <div>
                        <p className="text-sm text-gray-400">
                            Category
                        </p>

                        <p className="font-semibold text-gray-800 mt-1">
                            {complaint.category || "—"}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-400">
                            Severity
                        </p>

                        <p className="font-semibold text-gray-800 mt-1">
                            {complaint.severity || "—"}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-400">
                            Submitted On
                        </p>

                        <p className="font-semibold text-gray-800 mt-1">
                            {formatDate(complaint.createdAt)}
                        </p>
                    </div>

                </div>

            </div>

            {/* Comments */}
            <div className="bg-white rounded-xl shadow-sm p-6">

                <h2 className="text-xl font-bold text-gray-800 mb-5">
                    Comments ({comments.length})
                </h2>

                {comments.length === 0 ? (
                    <div className="bg-gray-50 rounded-lg p-5 text-center text-gray-500">
                        No comments yet. Start the conversation below.
                    </div>
                ) : (
                    <div className="space-y-4">

                        {comments.map((comment) => (
                            <div
                                key={comment.id}
                                className="border border-gray-100 rounded-lg p-4"
                            >

                                <div className="flex flex-col sm:flex-row sm:justify-between gap-2">

                                    <p className="font-semibold text-gray-800">
                                        {comment.authorName || "User"}
                                    </p>

                                    <p className="text-xs text-gray-400">
                                        {formatDate(comment.createdAt)}
                                    </p>

                                </div>

                                <p className="text-gray-600 mt-3 whitespace-pre-wrap">
                                    {comment.message}
                                </p>

                            </div>
                        ))}

                    </div>
                )}

                {/* Add Comment */}
                <form
                    onSubmit={handleAddComment}
                    className="mt-6 pt-5 border-t"
                >

                    <label className="block font-semibold text-gray-700 mb-2">
                        Add a comment
                    </label>

                    <textarea
                        value={message}
                        onChange={(e) => {
                            setMessage(e.target.value);
                            setCommentError("");
                            setSuccess("");
                        }}
                        placeholder="Write your comment here..."
                        rows={4}
                        maxLength={2000}
                        className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                    />

                    <p className="text-xs text-gray-400 text-right mt-1">
                        {message.length}/2000 characters
                    </p>

                    {commentError && (
                        <p className="text-red-600 text-sm mt-2">
                            {commentError}
                        </p>
                    )}

                    {success && (
                        <p className="text-green-700 text-sm mt-2">
                            {success}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="mt-4 px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                    >
                        {submitting ? "Sending..." : "Post Comment"}
                    </button>

                </form>

            </div>

            {/* Attachments */}
            <AttachmentSection complaintId={complaintId} />

        </section>
    );
}

export default ComplaintDetails;
