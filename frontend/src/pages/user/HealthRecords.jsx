import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Plus, X, Activity, Thermometer, Weight } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const HealthRecords = () => {
    const [records, setRecords] = useState([]);
    const [pets, setPets] = useState([]);
    const [selectedPet, setSelectedPet] = useState('');
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        petId: '',
        recordType: 'Checkup',
        diagnosis: '',
        treatment: '',
        medications: '',
        notes: '',
        vitals: {
            temperature: '',
            weight: '',
            heartRate: '',
            respiratoryRate: ''
        }
    });

    useEffect(() => {
        fetchPets();
    }, []);

    useEffect(() => {
        if (selectedPet) {
            fetchRecords(selectedPet);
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

    const fetchRecords = async (petId) => {
        try {
            const res = await api.get(`/health/pet/${petId}`);
            setRecords(res.data.data || []);
        } catch (error) {
            console.error('Error fetching records:', error);
            setRecords([]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/health', formData);
            toast.success('Health record added successfully!');
            setShowModal(false);
            setFormData({
                petId: '',
                recordType: 'Checkup',
                diagnosis: '',
                treatment: '',
                medications: '',
                notes: '',
                vitals: {
                    temperature: '',
                    weight: '',
                    heartRate: '',
                    respiratoryRate: ''
                }
            });
            if (selectedPet) {
                fetchRecords(selectedPet);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add record');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-4xl font-bold gradient-text">Health Records</h1>
                    <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
                        <Plus className="w-5 h-5" />
                        Add Record
                    </button>
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary-600 mx-auto"></div>
                    </div>
                ) : pets.length === 0 ? (
                    <div className="card p-12 text-center">
                        <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600">No pets found. Add a pet first to track health records.</p>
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

                        {/* Records List */}
                        {records.length === 0 ? (
                            <div className="card p-12 text-center">
                                <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-600 mb-4">No health records yet for this pet</p>
                                <button onClick={() => setShowModal(true)} className="btn-primary">Add First Record</button>
                            </div>
                        ) : (
                            <div className="grid gap-6">
                                {records.map((record) => (
                                    <motion.div
                                        key={record._id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="card p-6"
                                    >
                                        <div className="flex items-start justify-between mb-4">
                                            <div>
                                                <h3 className="text-xl font-bold mb-1">{record.recordType}</h3>
                                                <p className="text-sm text-gray-500">
                                                    {new Date(record.recordDate).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                                                Recorded
                                            </span>
                                        </div>

                                        {record.diagnosis && (
                                            <div className="mb-3">
                                                <p className="text-sm font-semibold text-gray-700 mb-1">Diagnosis:</p>
                                                <p className="text-gray-600">{record.diagnosis}</p>
                                            </div>
                                        )}

                                        {record.treatment && (
                                            <div className="mb-3">
                                                <p className="text-sm font-semibold text-gray-700 mb-1">Treatment:</p>
                                                <p className="text-gray-600">{record.treatment}</p>
                                            </div>
                                        )}

                                        {record.medications && (
                                            <div className="mb-3">
                                                <p className="text-sm font-semibold text-gray-700 mb-1">Medications:</p>
                                                <p className="text-gray-600">{record.medications}</p>
                                            </div>
                                        )}

                                        {record.vitals && Object.keys(record.vitals).length > 0 && (
                                            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                                                <p className="text-sm font-semibold text-gray-700 mb-2">Vitals:</p>
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                    {record.vitals.temperature && (
                                                        <div className="flex items-center gap-2">
                                                            <Thermometer className="w-4 h-4 text-red-500" />
                                                            <span className="text-sm">{record.vitals.temperature}°F</span>
                                                        </div>
                                                    )}
                                                    {record.vitals.weight && (
                                                        <div className="flex items-center gap-2">
                                                            <Weight className="w-4 h-4 text-blue-500" />
                                                            <span className="text-sm">{record.vitals.weight} kg</span>
                                                        </div>
                                                    )}
                                                    {record.vitals.heartRate && (
                                                        <div className="flex items-center gap-2">
                                                            <Activity className="w-4 h-4 text-pink-500" />
                                                            <span className="text-sm">{record.vitals.heartRate} bpm</span>
                                                        </div>
                                                    )}
                                                    {record.vitals.respiratoryRate && (
                                                        <div className="flex items-center gap-2">
                                                            <Activity className="w-4 h-4 text-green-500" />
                                                            <span className="text-sm">{record.vitals.respiratoryRate} rpm</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {record.notes && (
                                            <div className="mt-3">
                                                <p className="text-sm font-semibold text-gray-700 mb-1">Notes:</p>
                                                <p className="text-gray-600 text-sm">{record.notes}</p>
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {/* Add Record Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold">Add Health Record</h2>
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
                                    <label className="block text-sm font-semibold mb-2">Record Type *</label>
                                    <select
                                        value={formData.recordType}
                                        onChange={(e) => setFormData({ ...formData, recordType: e.target.value })}
                                        className="input-field"
                                        required
                                    >
                                        <option value="Checkup">Checkup</option>
                                        <option value="Vaccination">Vaccination</option>
                                        <option value="Surgery">Surgery</option>
                                        <option value="Illness">Illness</option>
                                        <option value="Injury">Injury</option>
                                        <option value="Lab Test">Lab Test</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Diagnosis *</label>
                                    <textarea
                                        value={formData.diagnosis}
                                        onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                                        className="input-field"
                                        rows="2"
                                        placeholder="Enter diagnosis..."
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Treatment *</label>
                                    <textarea
                                        value={formData.treatment}
                                        onChange={(e) => setFormData({ ...formData, treatment: e.target.value })}
                                        className="input-field"
                                        rows="2"
                                        placeholder="Enter treatment details..."
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Medications</label>
                                    <input
                                        type="text"
                                        value={formData.medications}
                                        onChange={(e) => setFormData({ ...formData, medications: e.target.value })}
                                        className="input-field"
                                        placeholder="e.g., Amoxicillin 500mg"
                                    />
                                </div>

                                <div className="border-t pt-4">
                                    <p className="font-semibold mb-3">Vitals (Optional)</p>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm mb-2">Temperature (°F)</label>
                                            <input
                                                type="number"
                                                step="0.1"
                                                value={formData.vitals.temperature}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    vitals: { ...formData.vitals, temperature: e.target.value }
                                                })}
                                                className="input-field"
                                                placeholder="101.5"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm mb-2">Weight (kg)</label>
                                            <input
                                                type="number"
                                                step="0.1"
                                                value={formData.vitals.weight}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    vitals: { ...formData.vitals, weight: e.target.value }
                                                })}
                                                className="input-field"
                                                placeholder="25.5"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm mb-2">Heart Rate (bpm)</label>
                                            <input
                                                type="number"
                                                value={formData.vitals.heartRate}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    vitals: { ...formData.vitals, heartRate: e.target.value }
                                                })}
                                                className="input-field"
                                                placeholder="80"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm mb-2">Respiratory Rate (rpm)</label>
                                            <input
                                                type="number"
                                                value={formData.vitals.respiratoryRate}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    vitals: { ...formData.vitals, respiratoryRate: e.target.value }
                                                })}
                                                className="input-field"
                                                placeholder="20"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Additional Notes</label>
                                    <textarea
                                        value={formData.notes}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        className="input-field"
                                        rows="3"
                                        placeholder="Any additional observations..."
                                    />
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button type="submit" className="btn-primary flex-1">Add Record</button>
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

export default HealthRecords;
