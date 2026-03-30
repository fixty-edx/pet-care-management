import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building, MapPin, Phone, Mail, Clock, Star, Search } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const FindClinics = () => {
    const [clinics, setClinics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchClinics();
    }, []);

    const fetchClinics = async () => {
        try {
            const res = await api.get('/clinic');
            setClinics(res.data.data || []);
        } catch (error) {
            console.error('Error fetching clinics:', error);
            toast.error('Failed to load clinics');
        } finally {
            setLoading(false);
        }
    };

    const filteredClinics = clinics.filter(clinic =>
        clinic.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        clinic.address?.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        clinic.services?.some(service => service.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 p-8">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-4xl font-bold gradient-text mb-8">Find Veterinary Clinics</h1>

                {/* Search Bar */}
                <div className="card p-6 mb-8">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="input-field pl-12"
                            placeholder="Search by clinic name, city, or services..."
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary-600 mx-auto"></div>
                    </div>
                ) : filteredClinics.length === 0 ? (
                    <div className="card p-12 text-center">
                        <Building className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600">
                            {searchTerm ? 'No clinics found matching your search' : 'No clinics available'}
                        </p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 gap-6">
                        {filteredClinics.map((clinic) => (
                            <motion.div
                                key={clinic._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="card p-6 hover:shadow-2xl transition-all duration-300"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                                            <Building className="w-6 h-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold">{clinic.name}</h3>
                                            {clinic.isVerified && (
                                                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full font-semibold">
                                                    Verified
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    {clinic.rating && (
                                        <div className="flex items-center gap-1">
                                            <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                                            <span className="font-bold">{clinic.rating.toFixed(1)}</span>
                                        </div>
                                    )}
                                </div>

                                {clinic.address && (
                                    <div className="flex items-start gap-2 mb-3 text-gray-600">
                                        <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                        <p className="text-sm">
                                            {clinic.address.street}, {clinic.address.city}, {clinic.address.state} {clinic.address.zipCode}
                                        </p>
                                    </div>
                                )}

                                {clinic.phone && (
                                    <div className="flex items-center gap-2 mb-3 text-gray-600">
                                        <Phone className="w-5 h-5" />
                                        <a href={`tel:${clinic.phone}`} className="text-sm hover:text-primary-600">
                                            {clinic.phone}
                                        </a>
                                    </div>
                                )}

                                {clinic.email && (
                                    <div className="flex items-center gap-2 mb-3 text-gray-600">
                                        <Mail className="w-5 h-5" />
                                        <a href={`mailto:${clinic.email}`} className="text-sm hover:text-primary-600">
                                            {clinic.email}
                                        </a>
                                    </div>
                                )}

                                {clinic.workingHours && (
                                    <div className="flex items-start gap-2 mb-3 text-gray-600">
                                        <Clock className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                        <div className="text-sm">
                                            <p className="font-semibold">Working Hours:</p>
                                            <p>{clinic.workingHours.weekdays || 'Mon-Fri: 9AM-6PM'}</p>
                                            {clinic.workingHours.weekends && (
                                                <p>{clinic.workingHours.weekends}</p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {clinic.services && clinic.services.length > 0 && (
                                    <div className="mt-4">
                                        <p className="text-sm font-semibold text-gray-700 mb-2">Services:</p>
                                        <div className="flex flex-wrap gap-2">
                                            {clinic.services.map((service, index) => (
                                                <span
                                                    key={index}
                                                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold"
                                                >
                                                    {service}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {clinic.description && (
                                    <p className="mt-4 text-sm text-gray-600 border-t pt-4">
                                        {clinic.description}
                                    </p>
                                )}

                                <button className="w-full mt-4 btn-primary">
                                    Book Appointment
                                </button>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FindClinics;
