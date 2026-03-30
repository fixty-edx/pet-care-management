import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Syringe, Plus, X, Calendar, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const Vaccinations = () => {
    const [vaccinations, setVaccinations] = useState([]);
    const [pets, setPets] = useState([]);
    const [selectedPet, setSelectedPet] = useState('');
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        petId: '',
        vaccineName: '',
        administeredDate: '',
        nextDueDate: '',
        veterinarianName: '',
        batchNumber: '',
        notes: ''
    });

    useEffect(() => {
        fetchPets();
    }, []);

    useEffect(() => {
        if (selectedPet) {
            fetchVaccinations(selectedPet);
        }
    }, [selectedPet]);

    const fetchPets = async () => {
        try {
            const res = await api.get('/pets');
            const petsData = res.data.data || [];
            setPets(petsData);
            if (petsData.length > 0) {
                setSelectedPet(petsData[0]._id);
            }
        } catch (error) {
            console.error('Error fetching pets:', error);
            toast.error('Failed to load pets');
        } finally {
            setLoading(false);
        }
    };

    const fetchVaccinations = async (petId) => {
        try {
            const res = await api.get(`/vaccinations/pet/${petId}`);
            setVaccinations(res.data.data || []);
        } catch (error) {
            console.error('Error fetching vaccinations:', error);
            setVaccinations([]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/vaccinations', formData);
            toast.success('Vaccination record added successfully!');
            setShowModal(false);
            setFormData({
                petId: '',
                vaccineName: '',
                administeredDate: '',
                nextDueDate: '',
                veterinarianName: '',
                batchNumber: '',
                notes: ''
            });
            if (selectedPet) {
                fetchVaccinations(selectedPet);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add vaccination');
        }
    };

    const isOverdue = (dueDate) => {
        return new Date(dueDate) < new Date();
    };

    const isDueSoon = (dueDate) => {
        const today = new Date();
        const due = new Date(dueDate);
        const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
        return diffDays > 0 && diffDays <= 30;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-4xl font-bold gradient-text">Vaccinations</h1>
                    <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
                        <Plus className="w-5 h-5" />
                        Add Vaccination
                    </button>
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary-600 mx-auto"></div>
                    </div>
                ) : pets.length === 0 ? (
                    <div className="card p-12 text-center">
                        <Syringe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600">No pets found. Add a pet first to track vaccinations.</p>
                    </div>
                ) : (
                    <>
                        {/* Pet Selector */}
                        <div className="card p-6 mb-6">
                            <label className="block text-sm font-semibold mb-2">Select Pet</label>
                            <select
                                value={selectedPet}
                                onChange={(e) => setSelectedPet(e.target.value)}
                                className="input-field max-w-md"
                            >
                                {pets.map(pet => (
                                    <option key={pet._id} value={pet._id}>
                                        {pet.name} ({pet.species} - {pet.breed || 'Mixed'})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Vaccinations List */}
                        {vaccinations.length === 0 ? (
                            <div className="card p-12 text-center">
                                <Syringe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-600 mb-4">No vaccination records yet for this pet</p>
                                <button onClick={() => setShowModal(true)} className="btn-primary">Add First Vaccination</button>
                            </div>
                        ) : (
                            <div className="grid gap-6">
                                {vaccinations.map((vaccination) => {
                                    const overdue = isOverdue(vaccination.nextDueDate);
                                    const dueSoon = isDueSoon(vaccination.nextDueDate);

                                    return (
                                        <motion.div
                                            key={vaccination._id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="card p-6"
                                        >
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center">
                                                        <Syringe className="w-6 h-6 text-white" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-xl font-bold">{vaccination.vaccineName}</h3>
                                                        <p className="text-sm text-gray-500">
                                                            Administered: {new Date(vaccination.administeredDate).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                </div>
                                                {overdue ? (
                                                    <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-semibold flex items-center gap-1">
                                                        <AlertCircle className="w-4 h-4" />
                                                        Overdue
                                                    </span>
                                                ) : dueSoon ? (
                                                    <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-semibold flex items-center gap-1">
                                                        <Calendar className="w-4 h-4" />
                                                        Due Soon
                                                    </span>
                                                ) : (
                                                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold flex items-center gap-1">
                                                        <CheckCircle className="w-4 h-4" />
                                                        Up to Date
                                                    </span>
                                                )}
                                            </div>

                                            <div className="grid md:grid-cols-2 gap-4 mb-4">
                                                <div>
                                                    <p className="text-sm font-semibold text-gray-700">Next Due Date:</p>
                                                    <p className={`text-lg font-bold ${overdue ? 'text-red-600' : dueSoon ? 'text-orange-600' : 'text-green-600'}`}>
                                                        {new Date(vaccination.nextDueDate).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                {vaccination.veterinarianName && (
                                                    <div>
                                                        <p className="text-sm font-semibold text-gray-700">Veterinarian:</p>
                                                        <p className="text-gray-600">{vaccination.veterinarianName}</p>
                                                    </div>
                                                )}
                                            </div>

                                            {vaccination.batchNumber && (
                                                <div className="mb-3">
                                                    <p className="text-sm font-semibold text-gray-700">Batch Number:</p>
                                                    <p className="text-gray-600 font-mono text-sm">{vaccination.batchNumber}</p>
                                                </div>
                                            )}

                                            {vaccination.notes && (
                                                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                                                    <p className="text-sm font-semibold text-gray-700 mb-1">Notes:</p>
                                                    <p className="text-gray-600 text-sm">{vaccination.notes}</p>
                                                </div>
                                            )}
                                        </motion.div>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}

                {/* Add Vaccination Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold">Add Vaccination Record</h2>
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
                                    <label className="block text-sm font-semibold mb-2">Vaccine Name *</label>
                                    <input
                                        type="text"
                                        value={formData.vaccineName}
                                        onChange={(e) => setFormData({ ...formData, vaccineName: e.target.value })}
                                        className="input-field"
                                        placeholder="e.g., Rabies, DHPP, Bordetella"
                                        required
                                    />
                                </div>

                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold mb-2">Administered Date *</label>
                                        <input
                                            type="date"
                                            value={formData.administeredDate}
                                            onChange={(e) => setFormData({ ...formData, administeredDate: e.target.value })}
                                            className="input-field"
                                            max={new Date().toISOString().split('T')[0]}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold mb-2">Next Due Date *</label>
                                        <input
                                            type="date"
                                            value={formData.nextDueDate}
                                            onChange={(e) => setFormData({ ...formData, nextDueDate: e.target.value })}
                                            className="input-field"
                                            min={new Date().toISOString().split('T')[0]}
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Veterinarian Name</label>
                                    <input
                                        type="text"
                                        value={formData.veterinarianName}
                                        onChange={(e) => setFormData({ ...formData, veterinarianName: e.target.value })}
                                        className="input-field"
                                        placeholder="Dr. Smith"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Batch Number</label>
                                    <input
                                        type="text"
                                        value={formData.batchNumber}
                                        onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                                        className="input-field"
                                        placeholder="LOT123456"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Notes</label>
                                    <textarea
                                        value={formData.notes}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        className="input-field"
                                        rows="3"
                                        placeholder="Any side effects or additional information..."
                                    />
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button type="submit" className="btn-primary flex-1">Add Vaccination</button>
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

export default Vaccinations;
