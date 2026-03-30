import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Building, Activity, CheckCircle, LogOut, Shield, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const [stats, setStats] = useState({ totalUsers: 0, totalClinics: 0, totalPets: 0, pendingVerifications: 0 });
    const [menuOpen, setMenuOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await api.get('/admin/stats');
            setStats(res.data.data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const navItems = [
        { to: '/admin/dashboard', label: 'Dashboard', icon: <Activity /> },
        { to: '/admin/users', label: 'Users', icon: <Users /> },
        { to: '/admin/clinics', label: 'Clinics', icon: <Building /> },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-red-50">
            {/* Header */}
            <header className="glass-effect sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-r from-red-600 to-orange-600 p-2 rounded-lg">
                                <Shield className="w-6 h-6 text-white" />
                            </div>
                            <h1 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">Admin Panel</h1>
                        </div>

                        <div className="hidden md:flex items-center gap-4">
                            <span className="text-gray-700">Welcome, <strong>{user?.name || 'Admin'}</strong></span>
                            <button onClick={logout} className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-xl transition-all duration-200 flex items-center gap-2">
                                <LogOut className="w-4 h-4" />
                                Logout
                            </button>
                        </div>

                        <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden">
                            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>

                    {/* Mobile Menu */}
                    {menuOpen && (
                        <div className="md:hidden mt-4 space-y-2">
                            {navItems.map((item, index) => (
                                <Link key={index} to={item.to} className="block px-4 py-2 hover:bg-red-50 rounded-lg">
                                    {item.label}
                                </Link>
                            ))}
                            <button onClick={logout} className="w-full text-left px-4 py-2 hover:bg-red-50 rounded-lg text-red-600">
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Navigation */}
                <div className="hidden md:flex gap-4 mb-8">
                    {navItems.map((item, index) => (
                        <Link key={index} to={item.to} className="card-hover p-4 flex items-center gap-2">
                            <div className="text-red-600">{item.icon}</div>
                            <span className="font-semibold">{item.label}</span>
                        </Link>
                    ))}
                </div>

                <h2 className="text-3xl font-bold mb-8 bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">Platform Statistics</h2>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-red-600 mx-auto"></div>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-4 gap-6">
                        <div className="card p-6 hover:shadow-2xl transition-all duration-300">
                            <div className="flex items-center justify-between">
                                <div><p className="text-gray-600 text-sm">Total Users</p><p className="text-3xl font-bold text-primary-600">{stats.totalUsers}</p></div>
                                <Users className="w-12 h-12 text-primary-200" />
                            </div>
                        </div>

                        <div className="card p-6 hover:shadow-2xl transition-all duration-300">
                            <div className="flex items-center justify-between">
                                <div><p className="text-gray-600 text-sm">Total Clinics</p><p className="text-3xl font-bold text-secondary-600">{stats.totalClinics}</p></div>
                                <Building className="w-12 h-12 text-secondary-200" />
                            </div>
                        </div>

                        <div className="card p-6 hover:shadow-2xl transition-all duration-300">
                            <div className="flex items-center justify-between">
                                <div><p className="text-gray-600 text-sm">Total Pets</p><p className="text-3xl font-bold text-green-600">{stats.totalPets}</p></div>
                                <Activity className="w-12 h-12 text-green-200" />
                            </div>
                        </div>

                        <div className="card p-6 hover:shadow-2xl transition-all duration-300">
                            <div className="flex items-center justify-between">
                                <div><p className="text-gray-600 text-sm">Pending Verifications</p><p className="text-3xl font-bold text-orange-600">{stats.pendingVerifications}</p></div>
                                <CheckCircle className="w-12 h-12 text-orange-200" />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
