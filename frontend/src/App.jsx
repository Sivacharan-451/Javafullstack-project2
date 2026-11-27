
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

import StudentDashboard from "./pages/StudentDashboard.jsx";
import StaffDashboard from "./pages/StaffDashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";

import ProtectedRoute from "./routes/ProtectedRoute.jsx";

function App() {

    return (

        <BrowserRouter>

            <Routes>

                {/* Public Routes */}

                <Route path="/" element={<Login />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Student Protected Route */}

                <Route element={<ProtectedRoute allowedRoles={["STUDENT"]} />}>
                    <Route
                        path="/student-dashboard"
                        element={<StudentDashboard />}
                    />
                </Route>

                {/* Staff Protected Route */}

                <Route element={<ProtectedRoute allowedRoles={["STAFF"]} />}>
                    <Route
                        path="/staff-dashboard"
                        element={<StaffDashboard />}
                    />
                </Route>

                {/* Admin Protected Route */}

                <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
                    <Route
                        path="/admin-dashboard"
                        element={<AdminDashboard />}
                    />
                </Route>

            </Routes>

        </BrowserRouter>

    );
}

export default App;
