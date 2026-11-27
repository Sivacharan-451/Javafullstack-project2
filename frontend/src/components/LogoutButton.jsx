
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function LogoutButton() {

    const navigate = useNavigate();
    const { logout } = useAuth();

    const handleLogout = () => {

        // Clear authentication details
        logout();

        // Redirect to login page
        navigate("/login", { replace: true });
    };

    return (
        <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold px-5 py-2 rounded-lg transition duration-200"
        >
            Logout
        </button>
    );
}

export default LogoutButton;
