
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

// Custom hook to access authentication context
export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
};

// Authentication Provider
export const AuthProvider = ({ children }) => {

    // Get saved token when application starts
    const [token, setToken] = useState(
        () => localStorage.getItem("token")
    );

    // Get saved user information
    const [user, setUser] = useState(() => {
        try {
            const savedUser = localStorage.getItem("user");
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            return null;
        }
    });

    // Login function
    const login = (loginData) => {

        const { token, email, role } = loginData;

        const userData = {
            email,
            role: role.toUpperCase().replace("ROLE_", "")
        };

        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(userData));

        setToken(token);
        setUser(userData);
    };

    // Logout function
    const logout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setToken(null);
        setUser(null);
    };

    // Check authentication status
    const isAuthenticated = Boolean(token && user);

    const contextValue = {
        token,
        user,
        login,
        logout,
        isAuthenticated
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};
