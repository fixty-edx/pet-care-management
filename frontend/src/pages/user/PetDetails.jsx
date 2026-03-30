import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../../utils/api';

const PetDetails = () => {
    const { id } = useParams();
    const [pet, setPet] = useState(null);

    useEffect(() => {
        fetchPet();
    }, [id]);

    const fetchPet = async () => {
        try {
            const res = await api.get(`/pets/${id}`);
            setPet(res.data.data);
        } catch (error) {
            console.error(error);
        }
    };

    if (!pet) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary-600"></div></div>;

    return (
        <div className="min-h-screen p-8">
            <div className="max-w-4xl mx-auto">
                <div className="card p-8">
                    <h1 className="text-4xl font-bold mb-6 gradient-text">{pet.name}</h1>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div><p className="text-gray-600">Species</p><p className="font-semibold text-lg">{pet.species}</p></div>
                        <div><p className="text-gray-600">Breed</p><p className="font-semibold text-lg">{pet.breed || 'Mixed'}</p></div>
                        <div><p className="text-gray-600">Gender</p><p className="font-semibold text-lg">{pet.gender}</p></div>
                        <div><p className="text-gray-600">Age</p><p className="font-semibold text-lg">{pet.age?.years || 0} years {pet.age?.months || 0} months</p></div>
                        <div><p className="text-gray-600">Weight</p><p className="font-semibold text-lg">{pet.weight?.value} {pet.weight?.unit}</p></div>
                        <div><p className="text-gray-600">Color</p><p className="font-semibold text-lg">{pet.color || 'N/A'}</p></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PetDetails;
