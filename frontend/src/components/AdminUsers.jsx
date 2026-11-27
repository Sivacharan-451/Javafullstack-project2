
import { useEffect, useMemo, useState } from "react";
import { getAllUsers } from "../services/userService";

function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAllUsers();
            const result = response.data ?? response;

            const userList = Array.isArray(result)
                ? result
                : result.content ?? [];

            setUsers(userList);
        } catch (err) {
            console.error("Users loading error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load registered users."
            );
        } finally {
            setLoading(false);
        }
    };

    const filteredUsers = useMemo(() => {
        return users.filter((user) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                (user.name ?? "").toLowerCase().includes(searchText) ||
                (user.email ?? "").toLowerCase().includes(searchText) ||
                String(user.id ?? "").toLowerCase().includes(searchText);

            const matchesRole =
                roleFilter === "ALL" ||
                user.role === roleFilter;

            return matchesSearch && matchesRole;
        });
    }, [users, search, roleFilter]);

    const studentCount = users.filter(
        (user) => user.role === "STUDENT"
    ).length;

    const staffCount = users.filter(
        (user) => user.role === "STAFF"
    ).length;

    const adminCount = users.filter(
        (user) => user.role === "ADMIN"
    ).length;

    return (
        <section className="bg-white p-6 rounded-xl shadow-sm">

            {/* Header */}
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                        Manage Users
                    </h2>

                    <p className="text-gray-500 mt-1">
                        View registered students, staff and administrators.
                    </p>
                </div>

                <button
                    onClick={fetchUsers}
                    disabled={loading}
                    className="bg-purple-600 text-white px-5 py-2 rounded-lg hover:bg-purple-700 disabled:bg-gray-400"
                >
                    Refresh
                </button>
            </div>

            {/* User Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-7">

                <div className="bg-gray-50 p-5 rounded-lg">
                    <p className="text-gray-500">Students</p>
                    <h3 className="text-2xl font-bold mt-2">
                        {studentCount}
                    </h3>
                </div>

                <div className="bg-gray-50 p-5 rounded-lg">
                    <p className="text-gray-500">Staff Members</p>
                    <h3 className="text-2xl font-bold mt-2">
                        {staffCount}
                    </h3>
                </div>

                <div className="bg-gray-50 p-5 rounded-lg">
                    <p className="text-gray-500">Administrators</p>
                    <h3 className="text-2xl font-bold mt-2">
                        {adminCount}
                    </h3>
                </div>

            </div>

            {/* Search and Filter */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">

                <input
                    type="text"
                    placeholder="Search by name, email or ID..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border border-gray-300 rounded-lg px-4 py-3"
                />

                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="border border-gray-300 rounded-lg px-4 py-3"
                >
                    <option value="ALL">All Roles</option>
                    <option value="STUDENT">Students</option>
                    <option value="STAFF">Staff</option>
                    <option value="ADMIN">Administrators</option>
                </select>

            </div>

            <p className="text-sm text-gray-500 mb-4">
                Showing {filteredUsers.length} users
            </p>

            {/* Users List */}
            {loading ? (
                <p className="py-6 text-gray-500">
                    Loading users...
                </p>
            ) : error ? (
                <div className="py-6">
                    <p className="text-red-600">{error}</p>

                    <button
                        onClick={fetchUsers}
                        className="mt-3 bg-purple-600 text-white px-4 py-2 rounded-lg"
                    >
                        Try Again
                    </button>
                </div>
            ) : filteredUsers.length === 0 ? (
                <div className="text-center py-10">
                    <h3 className="font-semibold text-lg">
                        No Users Found
                    </h3>

                    <p className="text-gray-500 mt-2">
                        Try changing your search or role filter.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">

                    <table className="w-full text-left border-collapse">

                        <thead>
                            <tr className="bg-gray-100 text-gray-700">
                                <th className="p-3">User ID</th>
                                <th className="p-3">Name</th>
                                <th className="p-3">Email</th>
                                <th className="p-3">Role</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredUsers.map((user) => (
                                <tr
                                    key={user.id}
                                    className="border-b hover:bg-gray-50"
                                >
                                    <td className="p-3">
                                        {user.id}
                                    </td>

                                    <td className="p-3 font-medium">
                                        {user.name}
                                    </td>

                                    <td className="p-3">
                                        {user.email}
                                    </td>

                                    <td className="p-3">
                                        <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm">
                                            {user.role}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                    </table>

                </div>
            )}

        </section>
    );
}

export default AdminUsers;
