import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Plus, X, Check, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const Appointments = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [pets, setPets] = useState([]);
    const [clinics, setClinics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        petId: '',
        clinicId: '',
        appointmentType: 'Checkup',
        appointmentDate: '',
        appointmentTime: '',
        reason: '',
        priority: 'Normal'
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [appointmentsRes, petsRes, clinicsRes] = await Promise.all([
                api.get('/appointments'),
                api.get('/pets'),
                api.get('/clinic')
            ]);
            setAppointments(appointmentsRes.data.data || []);
            setPets(petsRes.data.data || []);
            setClinics(clinicsRes.data.data || []);
        } catch (error) {
            console.error('Error fetching data:', error);
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/appointments', formData);
            toast.success('Appointment created successfully!');
            setShowModal(false);
            setFormData({
                petId: '',
                clinicId: '',
                appointmentType: 'Checkup',
                appointmentDate: '',
                appointmentTime: '',
                reason: '',
                priority: 'Normal'
            });
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create appointment');
        }
    };

    const updateStatus = async (id, status) => {
        try {
            await api.put(`/appointments/${id}/status`, { status });
            toast.success('Appointment updated!');
            fetchData();
        } catch (error) {
            toast.error('Failed to update appointment');
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            'Scheduled': 'bg-blue-100 text-blue-800',
            'Confirmed': 'bg-green-100 text-green-800',
            'Completed': 'bg-gray-100 text-gray-800',
            'Cancelled': 'bg-red-100 text-red-800'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    const getPriorityColor = (priority) => {
        const colors = {
            'Low': 'text-green-600',
            'Normal': 'text-blue-600',
            'High': 'text-orange-600',
            'Emergency': 'text-red-600'
        };
        return colors[priority] || 'text-gray-600';
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-4xl font-bold gradient-text">My Appointments</h1>
                    <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
                        <Plus className="w-5 h-5" />
                        Book Appointment
                    </button>
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary-600 mx-auto"></div>
                    </div>
                ) : appointments.length === 0 ? (
                    <div className="card p-12 text-center">
                        <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600 mb-4">No appointments yet</p>
                        <button onClick={() => setShowModal(true)} className="btn-primary">Book Your First Appointment</button>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {appointments.map((apt) => (
                            <motion.div
                                key={apt._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="card p-6"
                            >
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-xl font-bold">{apt.appointmentType}</h3>
                                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(apt.status)}`}>
                                                {apt.status}
                                            </span>
                                            <span className={`text-sm font-semibold ${getPriorityColor(apt.priority)}`}>
                                                {apt.priority} Priority
                                            </span>
                                        </div>
                                        <p className="text-gray-600 mb-2">{apt.reason}</p>
                                        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                            <div className="flex items-center gap-1">
                                                <Calendar className="w-4 h-4" />
                                                {new Date(apt.appointmentDate).toLocaleDateString()}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Clock className="w-4 h-4" />
                                                {apt.appointmentTime}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <MapPin className="w-4 h-4" />
                                                Clinic
                                            </div>
                                        </div>
                                    </div>
                                    {apt.status === 'Scheduled' && (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => updateStatus(apt._id, 'Confirmed')}
                                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all flex items-center gap-2"
                                            >
                                                <Check className="w-4 h-4" />
                                                Confirm
                                            </button>
                                            <button
                                                onClick={() => updateStatus(apt._id, 'Cancelled')}
                                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all flex items-center gap-2"
                                            >
                                                <X className="w-4 h-4" />
                                                Cancel
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}

                {/* Create Appointment Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold">Book Appointment</h2>
                                <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold mb-2">Select Pet *</label>
                                    <select
                                        value={formData.petId}
                                        onChange={(e) => setFormData({ ...formData, petId: e.target.value })}
                                        className="input-field"
                                        required
                                    >
                                        <option value="">Choose a pet</option>
                                        {pets.map(pet => (
                                            <option key={pet._id} value={pet._id}>{pet.name} ({pet.species})</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Select Clinic *</label>
                                    <select
                                        value={formData.clinicId}
                                        onChange={(e) => setFormData({ ...formData, clinicId: e.target.value })}
                                        className="input-field"
                                        required
                                    >
                                        <option value="">Choose a clinic</option>
                                        {clinics.map(clinic => (
                                            <option key={clinic._id} value={clinic._id}>{clinic.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Appointment Type *</label>
                                    <select
                                        value={formData.appointmentType}
                                        onChange={(e) => setFormData({ ...formData, appointmentType: e.target.value })}
                                        className="input-field"
                                        required
                                    >
                                        <option value="Checkup">Checkup</option>
                                        <option value="Vaccination">Vaccination</option>
                                        <option value="Surgery">Surgery</option>
                                        <option value="Emergency">Emergency</option>
                                        <option value="Grooming">Grooming</option>
                                        <option value="Consultation">Consultation</option>
                                    </select>
                                </div>

                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold mb-2">Date *</label>
                                        <input
                                            type="date"
                                            value={formData.appointmentDate}
                                            onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
                                            className="input-field"
                                            min={new Date().toISOString().split('T')[0]}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold mb-2">Time *</label>
                                        <input
                                            type="time"
                                            value={formData.appointmentTime}
                                            onChange={(e) => setFormData({ ...formData, appointmentTime: e.target.value })}
                                            className="input-field"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Priority</label>
                                    <select
                                        value={formData.priority}
                                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                        className="input-field"
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Normal">Normal</option>
                                        <option value="High">High</option>
                                        <option value="Emergency">Emergency</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Reason *</label>
                                    <textarea
                                        value={formData.reason}
                                        onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                        className="input-field"
                                        rows="3"
                                        placeholder="Describe the reason for this appointment..."
                                        required
                                    />
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button type="submit" className="btn-primary flex-1">Book Appointment</button>
                                    <button type="button" onClick={() => setShowModal(false)} className="btn-outline flex-1">Cancel</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Appointments;
