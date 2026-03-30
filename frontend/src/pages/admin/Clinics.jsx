import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building, Search, Mail, Phone, MapPin, CheckCircle, XCircle, Clock } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const AdminClinics = () => {
    const [clinics, setClinics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    useEffect(() => {
        fetchClinics();
    }, []);

    const fetchClinics = async () => {
        try {
            const res = await api.get('/admin/clinics');
            setClinics(res.data.data || []);
        } catch (error) {
            console.error('Error fetching clinics:', error);
            toast.error('Failed to load clinics');
        } finally {
            setLoading(false);
        }
    };

    const verifyClinic = async (clinicId) => {
        try {
            await api.put(`/admin/clinics/${clinicId}/verify`);
            toast.success('Clinic verified successfully');
            fetchClinics();
        } catch (error) {
            toast.error('Failed to verify clinic');
        }
    };

    const filteredClinics = clinics.filter(clinic => {
        const matchesSearch =
            clinic.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            clinic.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            clinic.address?.city?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus =
            filterStatus === 'all' ||
            (filterStatus === 'verified' && clinic.isVerified) ||
            (filterStatus === 'pending' && !clinic.isVerified);

        return matchesSearch && matchesStatus;
    });

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-red-50 p-8">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent mb-8">
                    Clinic Management
                </h1>

                {/* Filters */}
                <div className="card p-6 mb-8">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="input-field pl-12"
                                placeholder="Search by name, email, or city..."
                            />
                        </div>
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="input-field"
                        >
                            <option value="all">All Clinics</option>
                            <option value="verified">Verified</option>
                            <option value="pending">Pending Verification</option>
                        </select>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    <div className="card p-6">
                        <p className="text-sm text-gray-600 mb-1">Total Clinics</p>
                        <p className="text-3xl font-bold text-primary-600">{clinics.length}</p>
                    </div>
                    <div className="card p-6">
                        <p className="text-sm text-gray-600 mb-1">Verified</p>
                        <p className="text-3xl font-bold text-green-600">
                            {clinics.filter(c => c.isVerified).length}
                        </p>
                    </div>
                    <div className="card p-6">
                        <p className="text-sm text-gray-600 mb-1">Pending</p>
                        <p className="text-3xl font-bold text-orange-600">
                            {clinics.filter(c => !c.isVerified).length}
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-red-600 mx-auto"></div>
                    </div>
                ) : filteredClinics.length === 0 ? (
                    <div className="card p-12 text-center">
                        <Building className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600">
                            {searchTerm || filterStatus !== 'all' ? 'No clinics found matching your filters' : 'No clinics found'}
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {filteredClinics.map((clinic) => (
                            <motion.div
                                key={clinic._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="card p-6"
                            >
                                <div className="flex flex-col md:flex-row gap-6">
                                    <div className="flex-1">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                                                    <Building className="w-6 h-6 text-white" />
                                                </div>
                                                <div>
                                                    <h3 className="text-xl font-bold">{clinic.name}</h3>
                                                    {clinic.isVerified ? (
                                                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                                                            <CheckCircle className="w-3 h-3" />
                                                            Verified
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-semibold">
                                                            <Clock className="w-3 h-3" />
                                                            Pending Verification
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2 mb-4">
                                            {clinic.email && (
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Mail className="w-4 h-4" />
                                                    <span className="text-sm">{clinic.email}</span>
                                                </div>
                                            )}
                                            {clinic.phone && (
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Phone className="w-4 h-4" />
                                                    <span className="text-sm">{clinic.phone}</span>
                                                </div>
                                            )}
                                            {clinic.address && (
                                                <div className="flex items-start gap-2 text-gray-600">
                                                    <MapPin className="w-4 h-4 mt-0.5" />
                                                    <span className="text-sm">
                                                        {clinic.address.street}, {clinic.address.city}, {clinic.address.state} {clinic.address.zipCode}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {clinic.services && clinic.services.length > 0 && (
                                            <div>
                                                <p className="text-sm font-semibold text-gray-700 mb-2">Services:</p>
                                                <div className="flex flex-wrap gap-2">
                                                    {clinic.services.map((service, index) => (
                                                        <span
                                                            key={index}
                                                            className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold"
                                                        >
                                                            {service}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {clinic.description && (
                                            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                                                <p className="text-sm text-gray-600">{clinic.description}</p>
                                            </div>
                                        )}

                                        {clinic.workingHours && (
                                            <div className="mt-4 text-sm text-gray-600">
                                                <p className="font-semibold">Working Hours:</p>
                                                <p>{clinic.workingHours.weekdays || 'Mon-Fri: 9AM-6PM'}</p>
                                                {clinic.workingHours.weekends && (
                                                    <p>{clinic.workingHours.weekends}</p>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-2 md:w-48">
                                        {!clinic.isVerified && (
                                            <button
                                                onClick={() => verifyClinic(clinic._id)}
                                                className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
                                            >
                                                <CheckCircle className="w-4 h-4" />
                                                Verify Clinic
                                            </button>
                                        )}
                                        <div className="text-sm text-gray-500 text-center">
                                            Joined: {new Date(clinic.createdAt).toLocaleDateString()}
                                        </div>
                                        {clinic.rating && (
                                            <div className="text-center">
                                                <p className="text-sm text-gray-600">Rating</p>
                                                <p className="text-2xl font-bold text-yellow-600">
                                                    ⭐ {clinic.rating.toFixed(1)}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminClinics;
