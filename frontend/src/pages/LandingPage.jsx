import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Calendar, Activity, Brain, Shield, Sparkles, ArrowRight, PawPrint } from 'lucide-react';

const LandingPage = () => {
    const features = [
        {
            icon: <Heart className="w-8 h-8" />,
            title: 'Complete Pet Health Management',
            description: 'Track medical records, vaccinations, and health history in one place'
        },
        {
            icon: <Brain className="w-8 h-8" />,
            title: 'AI-Powered Insights',
            description: 'Get personalized feeding schedules, health predictions, and care recommendations'
        },
        {
            icon: <Calendar className="w-8 h-8" />,
            title: 'Smart Appointment Scheduling',
            description: 'Book and manage vet appointments with automated reminders'
        },
        {
            icon: <Activity className="w-8 h-8" />,
            title: 'Diet & Nutrition Tracking',
            description: 'AI-generated meal plans and feeding logs tailored to your pet'
        },
        {
            icon: <Shield className="w-8 h-8" />,
            title: 'Vaccination Management',
            description: 'Never miss a vaccination with intelligent reminder system'
        },
        {
            icon: <Sparkles className="w-8 h-8" />,
            title: '24/7 AI Pet Care Assistant',
            description: 'Get instant answers to pet care questions anytime'
        }
    ];

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative overflow-hidden py-20 px-4">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-100 via-purple-100 to-pink-100 opacity-50"></div>

                <div className="relative max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-center"
                    >
                        <div className="flex justify-center mb-6">
                            <div className="bg-gradient-to-r from-primary-600 to-secondary-600 p-4 rounded-full">
                                <PawPrint className="w-16 h-16 text-white" />
                            </div>
                        </div>

                        <h1 className="text-6xl md:text-7xl font-bold mb-6">
                            <span className="gradient-text">Smart Pet Care</span>
                        </h1>

                        <p className="text-2xl md:text-3xl text-gray-700 mb-4">
                            AI-Powered Pet Health Management
                        </p>

                        <p className="text-lg text-gray-600 mb-12 max-w-3xl mx-auto">
                            Transform your pet care experience with intelligent health tracking, AI-driven insights,
                            and seamless clinic integration. Your pet's health, simplified.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link to="/register" className="btn-primary text-lg group">
                                Get Started Free
                                <ArrowRight className="inline-block ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Link>

                            <Link to="/login" className="btn-outline text-lg">
                                Sign In
                            </Link>

                            <Link to="/admin/login" className="btn-secondary text-lg">
                                Admin Login
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 px-4 bg-white/50 backdrop-blur-sm">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">
                            Everything Your Pet Needs
                        </h2>
                        <p className="text-xl text-gray-600">
                            Comprehensive features powered by cutting-edge AI technology
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                viewport={{ once: true }}
                                className="card-hover p-8"
                            >
                                <div className="bg-gradient-to-br from-primary-500 to-secondary-500 w-16 h-16 rounded-2xl flex items-center justify-center text-white mb-6">
                                    {feature.icon}
                                </div>
                                <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
                                <p className="text-gray-600">{feature.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-4">
                <div className="max-w-4xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                        className="card p-12 text-center bg-gradient-to-br from-primary-600 to-secondary-600 text-white"
                    >
                        <h2 className="text-4xl md:text-5xl font-bold mb-6">
                            Ready to Transform Pet Care?
                        </h2>
                        <p className="text-xl mb-8 opacity-90">
                            Join thousands of pet owners and veterinarians using Smart Pet Care
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link to="/register" className="bg-white text-primary-700 hover:bg-gray-100 font-semibold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200">
                                Create Free Account
                            </Link>
                            <Link to="/register?role=clinic" className="border-2 border-white text-white hover:bg-white/10 font-semibold py-4 px-8 rounded-xl transition-all duration-200">
                                Register as Clinic
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-12 px-4">
                <div className="max-w-7xl mx-auto text-center">
                    <div className="flex justify-center mb-4">
                        <PawPrint className="w-10 h-10" />
                    </div>
                    <p className="text-gray-400">
                        © 2026 Smart Pet Care. All rights reserved.
                    </p>
                    <p className="text-gray-500 mt-2">
                        AI-Powered Pet Health Management System
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
