
import { useEffect, useState } from "react";

import {
    getAttachments,
    uploadAttachment,
    downloadAttachment
} from "../services/attachmentService";

function AttachmentSection({ complaintId }) {
    const [attachments, setAttachments] = useState([]);
    const [file, setFile] = useState(null);

    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        fetchAttachments();
    }, [complaintId]);

    const fetchAttachments = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAttachments(complaintId);

            setAttachments(response.data ?? response ?? []);
        } catch (err) {
            console.error("Attachment error:", err);
            setError("Unable to load attachments.");
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async () => {
        if (!file) {
            setError("Please select a file.");
            return;
        }

        const allowedExtensions = [
            "jpg", "jpeg", "png", "gif", "webp", "pdf"
        ];

        const extension = file.name
            .split(".")
            .pop()
            .toLowerCase();

        if (!allowedExtensions.includes(extension)) {
            setError("Only JPG, JPEG, PNG, GIF, WEBP and PDF files are allowed.");
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setError("File size must not exceed 10 MB.");
            return;
        }

        try {
            setUploading(true);
            setError("");
            setSuccess("");

            await uploadAttachment(complaintId, file);

            setFile(null);
            document.getElementById(
                `attachment-${complaintId}`
            ).value = "";

            setSuccess("File uploaded successfully.");

            await fetchAttachments();
        } catch (err) {
            console.error("Upload error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to upload attachment."
            );
        } finally {
            setUploading(false);
        }
    };

    const handleDownload = async (attachment) => {
        try {
            const response = await downloadAttachment(
                complaintId,
                attachment.id
            );

            const url = window.URL.createObjectURL(
                new Blob([response.data])
            );

            const link = document.createElement("a");

            link.href = url;
            link.download = attachment.fileName || "attachment";

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error("Download error:", err);
            setError("Unable to download attachment.");
        }
    };

    return (
        <section className="bg-white p-6 rounded-xl shadow-sm mt-6">

            <h3 className="text-xl font-semibold mb-5">
                Complaint Attachments
            </h3>

            {/* Upload */}
            <div className="border border-gray-200 rounded-lg p-4 mb-6">

                <label className="block font-medium mb-3">
                    Upload a file
                </label>

                <input
                    id={`attachment-${complaintId}`}
                    type="file"
                    accept=".jpg,.jpeg,.png,.gif,.webp,.pdf"
                    onChange={(e) => setFile(e.target.files[0])}
                    className="w-full border rounded-lg p-2"
                />

                <p className="text-sm text-gray-500 mt-2">
                    Allowed: JPG, JPEG, PNG, GIF, WEBP, PDF.
                    Maximum size: 10 MB.
                </p>

                <button
                    onClick={handleUpload}
                    disabled={!file || uploading}
                    className="mt-4 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
                >
                    {uploading ? "Uploading..." : "Upload Attachment"}
                </button>

            </div>

            {success && (
                <p className="text-green-600 mb-3">{success}</p>
            )}

            {error && (
                <p className="text-red-600 mb-3">{error}</p>
            )}

            {/* Attachment List */}
            <h4 className="font-semibold mb-3">
                Uploaded Files
            </h4>

            {loading ? (
                <p>Loading attachments...</p>
            ) : attachments.length === 0 ? (
                <p className="text-gray-500">
                    No attachments available.
                </p>
            ) : (
                <div className="space-y-3">

                    {attachments.map((attachment) => (
                        <div
                            key={attachment.id}
                            className="flex flex-wrap justify-between items-center gap-3 border rounded-lg p-4"
                        >
                            <div>
                                <p className="font-medium">
                                    {attachment.fileName}
                                </p>

                                <p className="text-sm text-gray-500">
                                    {attachment.fileType}
                                </p>
                            </div>

                            <button
                                onClick={() => handleDownload(attachment)}
                                className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
                            >
                                Download
                            </button>
                        </div>
                    ))}

                </div>
            )}

        </section>
    );
}

export default AttachmentSection;
