
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles }) {

    const { isAuthenticated, user } = useAuth();

    // Check whether user is logged in
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Check whether user has permission
    if (!allowedRoles.includes(user.role)) {
        switch (user.role) {
            case "STUDENT":
                return <Navigate to="/student-dashboard" replace />;

            case "STAFF":
                return <Navigate to="/staff-dashboard" replace />;

            case "ADMIN":
                return <Navigate to="/admin-dashboard" replace />;

            default:
                return <Navigate to="/login" replace />;
        }
    }

    return <Outlet />;
}

export default ProtectedRoute;
