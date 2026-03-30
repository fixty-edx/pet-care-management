import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

async function testAI() {
    try {
        // 1. Register user
        console.log('1. Registering user...');
        const registerRes = await axios.post(`${API_URL}/auth/register/user`, {
            name: 'AI Test User',
            email: `aitest${Date.now()}@test.com`,
            password: 'test123',
            phone: '1234567890'
        });

        const token = registerRes.data.data.token;
        console.log('✓ User registered, token received\n');

        // 2. Create a pet
        console.log('2. Creating pet...');
        const petRes = await axios.post(`${API_URL}/pets`, {
            name: 'TestDog',
            species: 'Dog',
            breed: 'Labrador',
            gender: 'Male',
            dateOfBirth: '2020-01-01',
            weight: { value: 25, unit: 'kg' }
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const petId = petRes.data.data._id;
        console.log('✓ Pet created:', petId, '\n');

        // 3. Test AI Chatbot
        console.log('3. Testing AI Chatbot...');
        try {
            const chatRes = await axios.post(`${API_URL}/ai/chatbot`, {
                message: 'What should I feed my dog?'
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('✓ AI Chatbot Response:', chatRes.data.data.message.substring(0, 100), '...\n');
        } catch (error) {
            console.log('✗ AI Chatbot failed:');
            console.log('  Status:', error.response?.status);
            console.log('  Error:', error.response?.data);
            console.log('  Full error:', error.message, '\n');
        }

        // 4. Test AI Feeding Schedule
        console.log('4. Testing AI Feeding Schedule...');
        try {
            const feedRes = await axios.post(`${API_URL}/ai/feeding-schedule/${petId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('✓ AI Feeding Schedule:', JSON.stringify(feedRes.data.data, null, 2).substring(0, 200), '...\n');
        } catch (error) {
            console.log('✗ AI Feeding Schedule failed:');
            console.log('  Status:', error.response?.status);
            console.log('  Error:', error.response?.data);
            console.log('  Full error:', error.message, '\n');
        }

    } catch (error) {
        console.log('Error:', error.message);
        if (error.response) {
            console.log('Response:', error.response.data);
        }
    }
}

testAI();
