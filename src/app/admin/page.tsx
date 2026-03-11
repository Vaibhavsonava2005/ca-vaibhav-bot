'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building, CheckCircle, Clock, FileText, Search, User } from 'lucide-react';

export default function AdminPage() {
    const router = useRouter();
    const [admin, setAdmin] = useState<any>(null);
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            try {
                // 1. Check Auth (Admin only)
                const authRes = await fetch('/api/auth/me');
                if (!authRes.ok) {
                    router.push('/login');
                    return;
                }
                const authData = await authRes.json();
                if (authData.user.role !== 'admin') {
                    // If not admin, redirect to user dashboard
                    router.push('/dashboard');
                    return;
                }
                setAdmin(authData.user);

                // 2. Fetch Users (Mock for now, or real API if implemented)
                // In a real app, I'd create /api/admin/users. 
                // For this MVP, I'll simulate or if I have time I'll make the API.
                // Let's make a quick API route for this.
                const usersRes = await fetch('/api/admin/users');
                if (usersRes.ok) {
                    const usersData = await usersRes.json();
                    setUsers(usersData.users);
                }

            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [router]);

    if (loading) return <div className="flex h-screen items-center justify-center text-gray-500">Loading Admin Panel...</div>;
    if (!admin) return null;

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-12">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Admin Overview</h1>
                        <p className="text-gray-500">Welcome back, {admin.name}</p>
                    </div>
                    <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200">
                        <span className="font-bold text-blue-600">{users.length}</span> Active Clients
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                            <Building className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-gray-900">{users.length}</div>
                            <div className="text-sm text-gray-500">Total Companies</div>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
                        <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mr-4">
                            <Clock className="w-6 h-6 text-yellow-600" />
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-gray-900">{users.filter((u: any) => u.auditStatus === 'In-Progress').length}</div>
                            <div className="text-sm text-gray-500">Audits In-Progress</div>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-4">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-gray-900">{users.filter((u: any) => u.auditStatus === 'Completed').length}</div>
                            <div className="text-sm text-gray-500">Audits Completed</div>
                        </div>
                    </div>
                </div>

                {/* Clients Table */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 text-lg">Client Companies</h3>
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search companies..."
                                className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                    </div>
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-500 text-sm">
                            <tr>
                                <th className="px-6 py-4 font-medium">Company Name</th>
                                <th className="px-6 py-4 font-medium">Contact Person</th>
                                <th className="px-6 py-4 font-medium">Email</th>
                                <th className="px-6 py-4 font-medium">Audit Status</th>
                                <th className="px-6 py-4 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {users.map((user: any) => (
                                <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-gray-900">{user.companyName}</td>
                                    <td className="px-6 py-4 text-gray-600 flex items-center">
                                        <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-xs mr-2">{user.name.charAt(0)}</div>
                                        {user.name}
                                    </td>
                                    <td className="px-6 py-4 text-gray-500 text-sm">{user.email}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${user.auditStatus === 'Completed' ? 'bg-green-100 text-green-700' :
                                                user.auditStatus === 'In-Progress' ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-gray-100 text-gray-600'
                                            }`}>
                                            {user.auditStatus || 'Pending'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <button className="text-blue-600 hover:underline text-sm font-medium">View Audit</button>
                                    </td>
                                </tr>
                            ))}
                            {users.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-400">No companies found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
