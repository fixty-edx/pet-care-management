import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Utensils, Plus, X, Brain, Calendar } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const DietPlans = () => {
    const [dietPlans, setDietPlans] = useState([]);
    const [pets, setPets] = useState([]);
    const [selectedPet, setSelectedPet] = useState('');
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [generatingAI, setGeneratingAI] = useState(false);
    const [formData, setFormData] = useState({
        petId: '',
        planName: '',
        dailyCalories: '',
        meals: [{ name: '', time: '', portion: '', calories: '' }],
        goals: '',
        notes: ''
    });

    useEffect(() => {
        fetchPets();
    }, []);

    useEffect(() => {
        if (selectedPet) {
            fetchDietPlans(selectedPet);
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

    const fetchDietPlans = async (petId) => {
        try {
            const res = await api.get(`/diet/pet/${petId}`);
            setDietPlans(res.data.data || []);
        } catch (error) {
            console.error('Error fetching diet plans:', error);
            setDietPlans([]);
        }
    };

    const generateAIDiet = async () => {
        if (!formData.petId) {
            toast.error('Please select a pet first');
            return;
        }
        setGeneratingAI(true);
        try {
            const res = await api.post(`/ai/feeding-schedule/${formData.petId}`);
            const aiPlan = res.data.data;

            setFormData({
                ...formData,
                planName: 'AI Generated Plan',
                dailyCalories: aiPlan.dailyCalories || '',
                meals: aiPlan.meals?.map(meal => ({
                    name: meal.mealType || '',
                    time: meal.time || '',
                    portion: meal.portion || '',
                    calories: meal.calories || ''
                })) || [{ name: '', time: '', portion: '', calories: '' }],
                notes: aiPlan.recommendations?.join(', ') || ''
            });
            toast.success('AI diet plan generated!');
        } catch (error) {
            toast.error('Failed to generate AI diet plan');
        } finally {
            setGeneratingAI(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/diet', formData);
            toast.success('Diet plan created successfully!');
            setShowModal(false);
            setFormData({
                petId: '',
                planName: '',
                dailyCalories: '',
                meals: [{ name: '', time: '', portion: '', calories: '' }],
                goals: '',
                notes: ''
            });
            if (selectedPet) {
                fetchDietPlans(selectedPet);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create diet plan');
        }
    };

    const addMeal = () => {
        setFormData({
            ...formData,
            meals: [...formData.meals, { name: '', time: '', portion: '', calories: '' }]
        });
    };

    const removeMeal = (index) => {
        setFormData({
            ...formData,
            meals: formData.meals.filter((_, i) => i !== index)
        });
    };

    const updateMeal = (index, field, value) => {
        const newMeals = [...formData.meals];
        newMeals[index][field] = value;
        setFormData({ ...formData, meals: newMeals });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-4xl font-bold gradient-text">Diet Plans</h1>
                    <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
                        <Plus className="w-5 h-5" />
                        Create Plan
                    </button>
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary-600 mx-auto"></div>
                    </div>
                ) : pets.length === 0 ? (
                    <div className="card p-12 text-center">
                        <Utensils className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600">No pets found. Add a pet first to create diet plans.</p>
                    </div>
                ) : (
                    <>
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

                        {dietPlans.length === 0 ? (
                            <div className="card p-12 text-center">
                                <Utensils className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-600 mb-4">No diet plans yet for this pet</p>
                                <button onClick={() => setShowModal(true)} className="btn-primary">Create First Plan</button>
                            </div>
                        ) : (
                            <div className="grid gap-6">
                                {dietPlans.map((plan) => (
                                    <motion.div
                                        key={plan._id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="card p-6"
                                    >
                                        <div className="flex items-start justify-between mb-4">
                                            <div>
                                                <h3 className="text-xl font-bold mb-1">{plan.planName}</h3>
                                                <p className="text-sm text-gray-500">
                                                    Created: {new Date(plan.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm text-gray-600">Daily Calories</p>
                                                <p className="text-2xl font-bold text-primary-600">{plan.dailyCalories}</p>
                                            </div>
                                        </div>

                                        {plan.meals && plan.meals.length > 0 && (
                                            <div className="mb-4">
                                                <p className="text-sm font-semibold text-gray-700 mb-2">Meals:</p>
                                                <div className="space-y-2">
                                                    {plan.meals.map((meal, index) => (
                                                        <div key={index} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                                                            <div>
                                                                <p className="font-semibold">{meal.name || meal.mealType}</p>
                                                                <p className="text-sm text-gray-600">{meal.time} • {meal.portion}</p>
                                                            </div>
                                                            <p className="text-sm font-semibold text-primary-600">{meal.calories} cal</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {plan.goals && (
                                            <div className="mb-3">
                                                <p className="text-sm font-semibold text-gray-700">Goals:</p>
                                                <p className="text-gray-600">{plan.goals}</p>
                                            </div>
                                        )}

                                        {plan.notes && (
                                            <div className="p-3 bg-gray-50 rounded-lg">
                                                <p className="text-sm font-semibold text-gray-700 mb-1">Notes:</p>
                                                <p className="text-gray-600 text-sm">{plan.notes}</p>
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {showModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white rounded-2xl p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold">Create Diet Plan</h2>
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

                                <button
                                    type="button"
                                    onClick={generateAIDiet}
                                    disabled={generatingAI || !formData.petId}
                                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    <Brain className="w-5 h-5" />
                                    {generatingAI ? 'Generating...' : 'Generate AI Diet Plan'}
                                </button>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Plan Name *</label>
                                    <input
                                        type="text"
                                        value={formData.planName}
                                        onChange={(e) => setFormData({ ...formData, planName: e.target.value })}
                                        className="input-field"
                                        placeholder="e.g., Weight Loss Plan"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Daily Calories *</label>
                                    <input
                                        type="number"
                                        value={formData.dailyCalories}
                                        onChange={(e) => setFormData({ ...formData, dailyCalories: e.target.value })}
                                        className="input-field"
                                        placeholder="1500"
                                        required
                                    />
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <label className="text-sm font-semibold">Meals</label>
                                        <button type="button" onClick={addMeal} className="text-primary-600 text-sm font-semibold">+ Add Meal</button>
                                    </div>
                                    {formData.meals.map((meal, index) => (
                                        <div key={index} className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-2 p-3 bg-gray-50 rounded-lg">
                                            <input
                                                type="text"
                                                value={meal.name}
                                                onChange={(e) => updateMeal(index, 'name', e.target.value)}
                                                className="input-field text-sm"
                                                placeholder="Meal name"
                                            />
                                            <input
                                                type="time"
                                                value={meal.time}
                                                onChange={(e) => updateMeal(index, 'time', e.target.value)}
                                                className="input-field text-sm"
                                            />
                                            <input
                                                type="text"
                                                value={meal.portion}
                                                onChange={(e) => updateMeal(index, 'portion', e.target.value)}
                                                className="input-field text-sm"
                                                placeholder="Portion"
                                            />
                                            <div className="flex gap-1">
                                                <input
                                                    type="number"
                                                    value={meal.calories}
                                                    onChange={(e) => updateMeal(index, 'calories', e.target.value)}
                                                    className="input-field text-sm flex-1"
                                                    placeholder="Cal"
                                                />
                                                {formData.meals.length > 1 && (
                                                    <button type="button" onClick={() => removeMeal(index)} className="text-red-600">
                                                        <X className="w-5 h-5" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Goals</label>
                                    <input
                                        type="text"
                                        value={formData.goals}
                                        onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
                                        className="input-field"
                                        placeholder="e.g., Lose 2kg in 3 months"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Notes</label>
                                    <textarea
                                        value={formData.notes}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        className="input-field"
                                        rows="3"
                                        placeholder="Additional notes..."
                                    />
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button type="submit" className="btn-primary flex-1">Create Plan</button>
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

export default DietPlans;
