import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Users, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const ClinicDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalAppointments: 0,
        todayAppointments: 0,
        pendingAppointments: 0,
        completedAppointments: 0
    });
    const [recentAppointments, setRecentAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const appointmentsRes = await api.get('/appointments');
            const appointments = appointmentsRes.data.data || [];

            const today = new Date().toDateString();
            const todayAppts = appointments.filter(apt =>
                new Date(apt.appointmentDate).toDateString() === today
            );

            setStats({
                totalAppointments: appointments.length,
                todayAppointments: todayAppts.length,
                pendingAppointments: appointments.filter(apt => apt.status === 'Scheduled').length,
                completedAppointments: appointments.filter(apt => apt.status === 'Completed').length
            });

            setRecentAppointments(appointments.slice(0, 5));
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50 p-8">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
                    Clinic Dashboard
                </h1>
                <p className="text-gray-600 mb-8">Welcome back, {user?.name}!</p>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-600 mx-auto"></div>
                    </div>
                ) : (
                    <>
                        {/* Stats Grid */}
                        <div className="grid md:grid-cols-4 gap-6 mb-8">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="card p-6"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-600 text-sm mb-1">Total Appointments</p>
                                        <p className="text-3xl font-bold text-primary-600">{stats.totalAppointments}</p>
                                    </div>
                                    <Calendar className="w-12 h-12 text-primary-200" />
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="card p-6"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-600 text-sm mb-1">Today's Appointments</p>
                                        <p className="text-3xl font-bold text-blue-600">{stats.todayAppointments}</p>
                                    </div>
                                    <Clock className="w-12 h-12 text-blue-200" />
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="card p-6"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-600 text-sm mb-1">Pending</p>
                                        <p className="text-3xl font-bold text-orange-600">{stats.pendingAppointments}</p>
                                    </div>
                                    <Users className="w-12 h-12 text-orange-200" />
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="card p-6"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-600 text-sm mb-1">Completed</p>
                                        <p className="text-3xl font-bold text-green-600">{stats.completedAppointments}</p>
                                    </div>
                                    <CheckCircle className="w-12 h-12 text-green-200" />
                                </div>
                            </motion.div>
                        </div>

                        {/* Recent Appointments */}
                        <div className="card p-6">
                            <h2 className="text-2xl font-bold mb-6">Recent Appointments</h2>
                            {recentAppointments.length === 0 ? (
                                <div className="text-center py-8 text-gray-500">
                                    No appointments yet
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {recentAppointments.map((apt) => (
                                        <div
                                            key={apt._id}
                                            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all"
                                        >
                                            <div>
                                                <p className="font-semibold">{apt.appointmentType}</p>
                                                <p className="text-sm text-gray-600">
                                                    {new Date(apt.appointmentDate).toLocaleDateString()} at {apt.appointmentTime}
                                                </p>
                                                <p className="text-sm text-gray-500">{apt.reason}</p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${apt.status === 'Completed' ? 'bg-green-100 text-green-800' :
                                                    apt.status === 'Confirmed' ? 'bg-blue-100 text-blue-800' :
                                                        apt.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                                                            'bg-orange-100 text-orange-800'
                                                }`}>
                                                {apt.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default ClinicDashboard;
