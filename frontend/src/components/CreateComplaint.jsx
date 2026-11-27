
import { useState } from "react";
import { createComplaint } from "../services/complaintService";

function CreateComplaint() {

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [severity, setSeverity] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        // Validate fields
        if (
            !title.trim() ||
            !description.trim() ||
            !category.trim() ||
            !severity.trim()
        ) {
            setError("Please fill in all fields.");
            return;
        }

        try {

            setLoading(true);

            const response = await createComplaint({
                title: title.trim(),
                description: description.trim(),
                category: category.trim(),
                severity: severity.trim()
            });

            if (!response.success) {
                setError(response.message || "Complaint submission failed.");
                return;
            }

            setSuccess(
                response.message || "Complaint submitted successfully!"
            );

            // Clear form
            setTitle("");
            setDescription("");
            setCategory("");
            setSeverity("");

        } catch (err) {

            console.error("Complaint submission error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to submit complaint. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (

        <section
            id="create"
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >

            <div className="mb-6">

                <h2 className="text-xl font-bold text-gray-800">
                    Create New Complaint
                </h2>

                <p className="text-sm text-gray-500 mt-2">
                    Describe your issue and submit it to the college administration.
                </p>

            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

                {/* Complaint Title */}

                <div>

                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Complaint Title
                    </label>

                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter complaint title"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    />

                </div>

                {/* Description */}

                <div>

                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                    </label>

                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Explain your complaint in detail..."
                        rows="5"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none resize-y focus:ring-2 focus:ring-blue-500"
                    />

                </div>

                {/* Category */}

                <div>

                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category
                    </label>

                    <input
                        type="text"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Example: Infrastructure, Academics, Hostel"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    />

                </div>

                {/* Severity */}

                <div>

                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Severity
                    </label>

                    <select
                        value={severity}
                        onChange={(e) => setSeverity(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >

                        <option value="">
                            Select severity
                        </option>

                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="CRITICAL">Critical</option>

                    </select>

                </div>

                {/* Error Message */}

                {error && (

                    <div className="bg-red-50 text-red-600 border border-red-200 rounded-lg p-3 text-sm">
                        {error}
                    </div>

                )}

                {/* Success Message */}

                {success && (

                    <div className="bg-green-50 text-green-700 border border-green-200 rounded-lg p-3 text-sm">
                        {success}
                    </div>

                )}

                {/* Submit Button */}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold px-8 py-3 rounded-lg transition duration-200"
                >

                    {loading ? "Submitting..." : "Submit Complaint"}

                </button>

            </form>

        </section>

    );
}

export default CreateComplaint;
