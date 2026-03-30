import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, PawPrint } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const MyPets = () => {
    const [pets, setPets] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '', species: 'Dog', breed: '', gender: 'Male',
        dateOfBirth: '', weight: { value: '', unit: 'kg' }, color: ''
    });

    useEffect(() => {
        fetchPets();
    }, []);

    const fetchPets = async () => {
        try {
            const res = await api.get('/pets');
            setPets(res.data.data);
        } catch (error) {
            toast.error('Failed to fetch pets');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/pets', formData);
            toast.success('Pet added successfully!');
            setShowModal(false);
            fetchPets();
            setFormData({ name: '', species: 'Dog', breed: '', gender: 'Male', dateOfBirth: '', weight: { value: '', unit: 'kg' }, color: '' });
        } catch (error) {
            toast.error('Failed to add pet');
        }
    };

    return (
        <div className="min-h-screen p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-4xl font-bold gradient-text">My Pets</h1>
                    <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
                        <Plus className="w-5 h-5" /> Add Pet
                    </button>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {pets.map((pet) => (
                        <Link key={pet._id} to={`/user/pets/${pet._id}`} className="card-hover p-6">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white text-3xl font-bold">
                                    {pet.name[0]}
                                </div>
                                <div>
                                    <h3 className="font-bold text-xl">{pet.name}</h3>
                                    <p className="text-gray-600">{pet.species} • {pet.breed || 'Mixed'}</p>
                                </div>
                            </div>
                            <div className="space-y-2 text-sm">
                                <p><strong>Age:</strong> {pet.age?.years || 0} years {pet.age?.months || 0} months</p>
                                <p><strong>Gender:</strong> {pet.gender}</p>
                                <p><strong>Weight:</strong> {pet.weight?.value} {pet.weight?.unit}</p>
                            </div>
                        </Link>
                    ))}
                </div>

                {showModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="card p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <h2 className="text-2xl font-bold mb-6">Add New Pet</h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <input type="text" placeholder="Pet Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="input-field" required />
                                <select value={formData.species} onChange={(e) => setFormData({ ...formData, species: e.target.value })} className="input-field">
                                    <option>Dog</option><option>Cat</option><option>Bird</option><option>Rabbit</option><option>Other</option>
                                </select>
                                <input type="text" placeholder="Breed" value={formData.breed} onChange={(e) => setFormData({ ...formData, breed: e.target.value })} className="input-field" />
                                <select value={formData.gender} onChange={(e) => setFormData({ ...formData, gender: e.target.value })} className="input-field">
                                    <option>Male</option><option>Female</option><option>Unknown</option>
                                </select>
                                <input type="date" value={formData.dateOfBirth} onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })} className="input-field" required />
                                <div className="flex gap-4">
                                    <input type="number" placeholder="Weight" value={formData.weight.value} onChange={(e) => setFormData({ ...formData, weight: { ...formData.weight, value: e.target.value } })} className="input-field" />
                                    <select value={formData.weight.unit} onChange={(e) => setFormData({ ...formData, weight: { ...formData.weight, unit: e.target.value } })} className="input-field">
                                        <option>kg</option><option>lbs</option>
                                    </select>
                                </div>
                                <div className="flex gap-4">
                                    <button type="submit" className="btn-primary flex-1">Add Pet</button>
                                    <button type="button" onClick={() => setShowModal(false)} className="btn-outline flex-1">Cancel</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyPets;
