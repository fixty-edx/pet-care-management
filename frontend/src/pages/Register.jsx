import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Phone, Building, FileText, PawPrint } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [searchParams] = useSearchParams();
    const isClinic = searchParams.get('role') === 'clinic';

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        clinicName: '',
        licenseNumber: '',
        specialization: ['General']
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const user = await register(formData, isClinic ? 'CLINIC' : 'USER');
            navigate(`/${user.role.toLowerCase()}/dashboard`);
        } catch (error) {
            console.error('Registration error:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl"
            >
                <div className="card p-8">
                    <div className="flex justify-center mb-6">
                        <div className="bg-gradient-to-r from-primary-600 to-secondary-600 p-3 rounded-full">
                            <PawPrint className="w-10 h-10 text-white" />
                        </div>
                    </div>

                    <h1 className="text-3xl font-bold text-center mb-2 gradient-text">
                        {isClinic ? 'Register Your Clinic' : 'Create Account'}
                    </h1>
                    <p className="text-center text-gray-600 mb-8">
                        {isClinic ? 'Join our network of veterinary professionals' : 'Start managing your pet\'s health today'}
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input type="text" name="name" value={formData.name} onChange={handleChange} className="input-field pl-12" required />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input type="email" name="email" value={formData.email} onChange={handleChange} className="input-field pl-12" required />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input type="password" name="password" value={formData.password} onChange={handleChange} className="input-field pl-12" required />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="input-field pl-12" required />
                                </div>
                            </div>

                            {isClinic && (
                                <>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Clinic Name</label>
                                        <div className="relative">
                                            <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                            <input type="text" name="clinicName" value={formData.clinicName} onChange={handleChange} className="input-field pl-12" required />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">License Number</label>
                                        <div className="relative">
                                            <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                            <input type="text" name="licenseNumber" value={formData.licenseNumber} onChange={handleChange} className="input-field pl-12" required />
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        <button type="submit" disabled={loading} className="w-full btn-primary">
                            {loading ? <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mx-auto"></div> : 'Create Account'}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-gray-600">
                            Already have an account?{' '}
                            <Link to="/login" className="text-primary-600 font-semibold hover:text-primary-700">Sign In</Link>
                        </p>
                        {!isClinic && (
                            <p className="text-gray-600 mt-2">
                                <Link to="/register?role=clinic" className="text-secondary-600 font-semibold hover:text-secondary-700">Register as Clinic</Link>
                            </p>
                        )}
                    </div>
                </div>

                <div className="text-center mt-6">
                    <Link to="/" className="text-gray-600 hover:text-gray-800">← Back to Home</Link>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;
