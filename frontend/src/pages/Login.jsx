
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { loginUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";

function Login() {

    const navigate = useNavigate();
    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");

        // Validate empty fields
        if (!email.trim() || !password) {
            setError("Please enter email and password.");
            return;
        }

        // Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            setError("Please enter a valid email address.");
            return;
        }

        try {

            setLoading(true);

            // Call backend login API
            const response = await loginUser({
                email: email.trim(),
                password
            });

            // Extract nested LoginResponse
            const data = response.data;

            // Validate backend response
            if (!response.success || !data?.token || !data?.role) {
                setError(
                    response.message || "Invalid login response from server."
                );
                return;
            }

            // Save authentication details using AuthContext
            login(data);

            // Navigate based on user role
            const role = data.role.toUpperCase().replace("ROLE_", "");

            switch (role) {

                case "STUDENT":
                    navigate("/student-dashboard");
                    break;

                case "STAFF":
                    navigate("/staff-dashboard");
                    break;

                case "ADMIN":
                    navigate("/admin-dashboard");
                    break;

                default:
                    setError("Unknown user role received from server.");
                    break;
            }

        } catch (err) {

            console.error("Login error:", err);

            setError(
                err.response?.data?.message ||
                "Login failed. Please check your credentials."
            );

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

                {/* Login Card */}

                <div className="bg-white rounded-2xl shadow-lg p-8">

                    <h2 className="text-2xl font-bold text-gray-800 text-center">
                        Welcome Back
                    </h2>

                    <p className="text-gray-500 text-center mt-2 mb-7">
                        Login to your CampusConnect account
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-5">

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
                                    placeholder="Enter your password"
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

                        </div>

                        {/* Error Message */}

                        {error && (
                            <div className="bg-red-50 text-red-600 border border-red-200 rounded-lg p-3 text-sm">
                                {error}
                            </div>
                        )}

                        {/* Login Button */}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 rounded-lg transition duration-200"
                        >
                            {loading ? "Logging in..." : "Login"}
                        </button>

                    </form>

                    {/* Register Link */}

                    <p className="text-center text-gray-600 mt-6 text-sm">

                        Don't have an account?

                        <Link
                            to="/register"
                            className="text-blue-600 font-semibold ml-1 hover:underline"
                        >
                            Register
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

export default Login;
