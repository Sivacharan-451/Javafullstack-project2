
import { useState } from "react";
import { Link } from "react-router-dom";
import { registerUser } from "../services/authService";

function Register() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        // Check empty fields
        if (!name.trim() || !email.trim() || !password || !confirmPassword) {
            setError("Please fill in all fields.");
            return;
        }

        // Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            setError("Please enter a valid email address.");
            return;
        }

        // Validate password length
        if (password.length < 3) {
            setError("Password must contain at least 3 characters.");
            return;
        }

        // Confirm password
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {

            setLoading(true);

            // Call Spring Boot registration API
            const response = await registerUser({
                name: name.trim(),
                email: email.trim(),
                password: password
            });

            if (!response.success) {
                setError(response.message || "Registration failed.");
                return;
            }

            setSuccess(
                response.message || "Registration successful! You can now login."
            );

            // Clear form after successful registration
            setName("");
            setEmail("");
            setPassword("");
            setConfirmPassword("");

        } catch (err) {

            const errorData = err.response?.data;

            if (errorData?.errors) {
                setError(
                    Object.values(errorData.errors).join(", ")
                );
            } else {
                setError(
                    errorData?.message ||
                    "Registration failed. Please try again."
                );
            }

        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-10">

            <div className="w-full max-w-md">

                {/* Branding */}

                <div className="text-center mb-8">

                    <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-2xl text-3xl font-bold mb-4">
                        C
                    </div>

                    <h1 className="text-3xl font-bold text-blue-700">
                        CampusConnect
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Your Campus, Connected.
                    </p>

                </div>

                {/* Registration Card */}

                <div className="bg-white rounded-2xl shadow-lg p-8">

                    <h2 className="text-2xl font-bold text-gray-800 text-center">
                        Create Your Account
                    </h2>

                    <p className="text-gray-500 text-center mt-2 mb-7">
                        Join CampusConnect today
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Name */}

                        <div>

                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Full Name
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your full name"
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />

                        </div>

                        {/* Email */}

                        <div>

                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Email Address
                            </label>

                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />

                        </div>

                        {/* Password */}

                        <div>

                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Password
                            </label>

                            <div className="relative">

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Create a password"
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-16 outline-none focus:ring-2 focus:ring-blue-500"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-blue-600 font-medium"
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>

                            </div>

                            <p className="text-xs text-gray-400 mt-1">
                                Minimum 6 characters
                            </p>

                        </div>

                        {/* Confirm Password */}

                        <div>

                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Confirm Password
                            </label>

                            <div className="relative">

                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Confirm your password"
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-16 outline-none focus:ring-2 focus:ring-blue-500"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-blue-600 font-medium"
                                >
                                    {showConfirmPassword ? "Hide" : "Show"}
                                </button>

                            </div>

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

                        {/* Register Button */}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 rounded-lg transition duration-200"
                        >
                            {loading ? "Creating Account..." : "Create Account"}
                        </button>

                    </form>

                    {/* Login Link */}

                    <p className="text-center text-gray-600 mt-6 text-sm">

                        Already have an account?

                        <Link
                            to="/login"
                            className="text-blue-600 font-semibold ml-1 hover:underline"
                        >
                            Login
                        </Link>

                    </p>

                </div>

                <p className="text-center text-gray-400 text-xs mt-6">
                    © 2026 CampusConnect. All rights reserved.
                </p>

            </div>

        </div>
    );
}

export default Register;
