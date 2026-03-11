'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import CaBot from '@/components/CaBot';
import { LogOut } from 'lucide-react';

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function checkAuth() {
            try {
                const res = await fetch('/api/auth/me');
                if (res.ok) {
                    const data = await res.json();
                    setUser(data.user);
                } else {
                    router.push('/login');
                }
            } catch (e) {
                router.push('/login');
            } finally {
                setLoading(false);
            }
        }
        checkAuth();
    }, [router]);

    const handleLogout = async () => {
        // Clear cookie (if API existed) or just redirect for now
        router.push('/login');
    };

    if (loading) {
        return <div className="flex h-screen items-center justify-center bg-gray-50 text-gray-500">Loading Workspace...</div>;
    }

    if (!user) return null;

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
                <div className="p-6 border-b border-gray-100">
                    <h1 className="text-xl font-bold text-gray-800">CA Vaibhav</h1>
                    <p className="text-xs text-gray-400 mt-1">Automated Audit Suite</p>
                </div>

                <nav className="flex-1 p-4 space-y-1">
                    <div className="px-4 py-3 bg-blue-50 text-blue-700 font-medium rounded-lg">Audit Dashboard</div>
                    <div className="px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg cursor-pointer">Previous Audits</div>
                    <div className="px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg cursor-pointer">Company Settings</div>
                </nav>

                <div className="p-4 border-t border-gray-100">
                    <div className="flex items-center mb-4">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-600">
                            {user.name.charAt(0)}
                        </div>
                        <div className="ml-3 overflow-hidden">
                            <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                            <p className="text-xs text-gray-500 truncate">{user.companyName}</p>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="flex items-center text-sm text-red-500 hover:text-red-700 font-medium">
                        <LogOut className="w-4 h-4 mr-2" /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-4 md:p-8 flex flex-col items-center justify-center">
                <CaBot user={user} />
            </main>
        </div>
    );
}
