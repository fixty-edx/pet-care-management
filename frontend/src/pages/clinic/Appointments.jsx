import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, User, Phone, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const ClinicAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            const res = await api.get('/appointments');
            setAppointments(res.data.data || []);
        } catch (error) {
            console.error('Error fetching appointments:', error);
            toast.error('Failed to load appointments');
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, status) => {
        try {
            await api.put(`/appointments/${id}/status`, { status });
            toast.success(`Appointment ${status.toLowerCase()} successfully`);
            fetchAppointments();
        } catch (error) {
            toast.error('Failed to update appointment');
        }
    };

    const filteredAppointments = appointments.filter(apt => {
        if (filter === 'all') return true;
        return apt.status === filter;
    });

    const getStatusColor = (status) => {
        const colors = {
            'Scheduled': 'bg-orange-100 text-orange-800',
            'Confirmed': 'bg-blue-100 text-blue-800',
            'Completed': 'bg-green-100 text-green-800',
            'Cancelled': 'bg-red-100 text-red-800'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50 p-8">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-8">
                    Appointments Management
                </h1>

                {/* Filter Tabs */}
                <div className="card p-6 mb-8">
                    <div className="flex flex-wrap gap-2">
                        {['all', 'Scheduled', 'Confirmed', 'Completed', 'Cancelled'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilter(status)}
                                className={`px-4 py-2 rounded-lg font-semibold transition-all ${filter === status
                                        ? 'bg-purple-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                {status === 'all' ? 'All' : status}
                                {status !== 'all' && (
                                    <span className="ml-2 px-2 py-0.5 bg-white/20 rounded-full text-xs">
                                        {appointments.filter(apt => apt.status === status).length}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-600 mx-auto"></div>
                    </div>
                ) : filteredAppointments.length === 0 ? (
                    <div className="card p-12 text-center">
                        <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600">No appointments found</p>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {filteredAppointments.map((apt) => (
                            <motion.div
                                key={apt._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="card p-6"
                            >
                                <div className="flex flex-col md:flex-row justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-3">
                                            <h3 className="text-xl font-bold">{apt.appointmentType}</h3>
                                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(apt.status)}`}>
                                                {apt.status}
                                            </span>
                                            {apt.priority === 'Emergency' && (
                                                <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-semibold flex items-center gap-1">
                                                    <AlertCircle className="w-4 h-4" />
                                                    Emergency
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-gray-600 mb-3">{apt.reason}</p>

                                        <div className="grid md:grid-cols-2 gap-3 text-sm text-gray-600">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-4 h-4" />
                                                {new Date(apt.appointmentDate).toLocaleDateString()}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Clock className="w-4 h-4" />
                                                {apt.appointmentTime}
                                            </div>
                                            {apt.petId && (
                                                <div className="flex items-center gap-2">
                                                    <User className="w-4 h-4" />
                                                    Pet ID: {apt.petId}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {apt.status === 'Scheduled' && (
                                        <div className="flex flex-col gap-2 md:w-48">
                                            <button
                                                onClick={() => updateStatus(apt._id, 'Confirmed')}
                                                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
                                            >
                                                <CheckCircle className="w-4 h-4" />
                                                Confirm
                                            </button>
                                            <button
                                                onClick={() => updateStatus(apt._id, 'Cancelled')}
                                                className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
                                            >
                                                <XCircle className="w-4 h-4" />
                                                Cancel
                                            </button>
                                        </div>
                                    )}

                                    {apt.status === 'Confirmed' && (
                                        <div className="flex flex-col gap-2 md:w-48">
                                            <button
                                                onClick={() => updateStatus(apt._id, 'Completed')}
                                                className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
                                            >
                                                <CheckCircle className="w-4 h-4" />
                                                Complete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ClinicAppointments;
