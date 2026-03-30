import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PawPrint, Calendar, Heart, Activity, Brain, Plus, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const UserDashboard = () => {
    const { user, logout } = useAuth();
    const [stats, setStats] = useState({ pets: 0, appointments: 0, vaccinations: 0 });
    const [pets, setPets] = useState([]);
    const [upcomingAppointments, setUpcomingAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [petsRes, appointmentsRes] = await Promise.all([
                api.get('/pets'),
                api.get('/appointments')
            ]);

            setPets(petsRes.data.data);
            const upcoming = appointmentsRes.data.data.filter(apt =>
                apt.status === 'Scheduled' || apt.status === 'Confirmed'
            ).slice(0, 3);
            setUpcomingAppointments(upcoming);

            setStats({
                pets: petsRes.data.count,
                appointments: appointmentsRes.data.count,
                vaccinations: 0
            });
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const navItems = [
        { to: '/user/dashboard', icon: <Activity />, label: 'Dashboard' },
        { to: '/user/pets', icon: <PawPrint />, label: 'My Pets' },
        { to: '/user/appointments', icon: <Calendar />, label: 'Appointments' },
        { to: '/user/health-records', icon: <Heart />, label: 'Health Records' },
        { to: '/user/vaccinations', icon: <Activity />, label: 'Vaccinations' },
        { to: '/user/diet-plans', icon: <Activity />, label: 'Diet Plans' },
        { to: '/user/ai-assistant', icon: <Brain />, label: 'AI Assistant' },
        { to: '/user/find-clinics', icon: <Activity />, label: 'Find Clinics' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
            {/* Header */}
            <header className="glass-effect sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-r from-primary-600 to-secondary-600 p-2 rounded-lg">
                                <PawPrint className="w-6 h-6 text-white" />
                            </div>
                            <h1 className="text-2xl font-bold gradient-text">Smart Pet Care</h1>
                        </div>

                        <div className="hidden md:flex items-center gap-4">
                            <span className="text-gray-700">Welcome, <strong>{user?.name}</strong></span>
                            <button onClick={logout} className="btn-outline py-2 px-4 text-sm flex items-center gap-2">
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
                                <Link key={index} to={item.to} className="block px-4 py-2 hover:bg-primary-50 rounded-lg">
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
                <div className="hidden md:grid grid-cols-4 lg:grid-cols-8 gap-4 mb-8">
                    {navItems.map((item, index) => (
                        <Link key={index} to={item.to} className="card-hover p-4 text-center">
                            <div className="flex justify-center mb-2 text-primary-600">{item.icon}</div>
                            <p className="text-sm font-semibold">{item.label}</p>
                        </Link>
                    ))}
                </div>

                {/* Stats */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm">Total Pets</p>
                                <p className="text-3xl font-bold text-primary-600">{stats.pets}</p>
                            </div>
                            <PawPrint className="w-12 h-12 text-primary-200" />
                        </div>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm">Appointments</p>
                                <p className="text-3xl font-bold text-secondary-600">{stats.appointments}</p>
                            </div>
                            <Calendar className="w-12 h-12 text-secondary-200" />
                        </div>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm">Health Records</p>
                                <p className="text-3xl font-bold text-green-600">{stats.vaccinations}</p>
                            </div>
                            <Heart className="w-12 h-12 text-green-200" />
                        </div>
                    </motion.div>
                </div>

                {/* My Pets */}
                <div className="card p-6 mb-8">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold">My Pets</h2>
                        <Link to="/user/pets" className="btn-primary py-2 px-4 text-sm flex items-center gap-2">
                            <Plus className="w-4 h-4" />
                            Add Pet
                        </Link>
                    </div>

                    {loading ? (
                        <div className="text-center py-8">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-primary-600 mx-auto"></div>
                        </div>
                    ) : pets.length === 0 ? (
                        <div className="text-center py-12">
                            <PawPrint className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-600">No pets added yet</p>
                            <Link to="/user/pets" className="btn-primary mt-4 inline-block">Add Your First Pet</Link>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {pets.map((pet) => (
                                <Link key={pet._id} to={`/user/pets/${pet._id}`} className="card-hover p-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white text-2xl font-bold">
                                            {pet.name[0]}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-lg">{pet.name}</h3>
                                            <p className="text-gray-600 text-sm">{pet.species} • {pet.breed || 'Mixed'}</p>
                                            <p className="text-gray-500 text-xs">{pet.age?.years || 0} years old</p>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Upcoming Appointments */}
                <div className="card p-6">
                    <h2 className="text-2xl font-bold mb-6">Upcoming Appointments</h2>
                    {upcomingAppointments.length === 0 ? (
                        <div className="text-center py-8">
                            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-600">No upcoming appointments</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {upcomingAppointments.map((apt) => (
                                <div key={apt._id} className="border-l-4 border-primary-500 pl-4 py-2">
                                    <p className="font-semibold">{apt.appointmentType}</p>
                                    <p className="text-sm text-gray-600">{new Date(apt.appointmentDate).toLocaleDateString()} at {apt.appointmentTime}</p>
                                    <p className="text-sm text-gray-500">{apt.reason}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
