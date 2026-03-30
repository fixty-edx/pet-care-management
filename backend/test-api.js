import axios from 'axios';

const API_URL = 'http://localhost:5000/api';
let authToken = '';
let userId = '';
let petId = '';
let clinicId = '';
let appointmentId = '';

// Colors for console output
const colors = {
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[36m',
    reset: '\x1b[0m'
};

const log = {
    success: (msg) => console.log(`${colors.green}✓ ${msg}${colors.reset}`),
    error: (msg) => console.log(`${colors.red}✗ ${msg}${colors.reset}`),
    info: (msg) => console.log(`${colors.blue}ℹ ${msg}${colors.reset}`),
    section: (msg) => console.log(`\n${colors.yellow}${'='.repeat(60)}\n${msg}\n${'='.repeat(60)}${colors.reset}`)
};

// Test counter
let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

async function testEndpoint(name, testFn) {
    totalTests++;
    try {
        await testFn();
        passedTests++;
        log.success(`${name}`);
        return true;
    } catch (error) {
        failedTests++;
        log.error(`${name}: ${error.response?.data?.message || error.message}`);
        return false;
    }
}

// 1. Health Check
async function testHealthCheck() {
    log.section('1. HEALTH CHECK');

    await testEndpoint('GET / - API Health Check', async () => {
        const res = await axios.get('http://localhost:5000/');
        if (!res.data.message) throw new Error('Invalid response');
    });
}

// 2. Authentication Tests
async function testAuthentication() {
    log.section('2. AUTHENTICATION TESTS');

    // Register User
    await testEndpoint('POST /auth/register/user - Register Pet Owner', async () => {
        const res = await axios.post(`${API_URL}/auth/register/user`, {
            name: 'Test User',
            email: `testuser${Date.now()}@example.com`,
            password: 'password123',
            phone: '1234567890'
        });
        if (!res.data.data.token) throw new Error('No token received');
        authToken = res.data.data.token;
        userId = res.data.data.user.id;
    });

    // Login User
    await testEndpoint('POST /auth/login - User Login', async () => {
        const res = await axios.post(`${API_URL}/auth/login`, {
            email: 'testuser@example.com',
            password: 'password123'
        });
        // This might fail if user doesn't exist, which is okay
    });

    // Admin Login
    await testEndpoint('POST /auth/admin/login - Admin Login', async () => {
        const res = await axios.post(`${API_URL}/auth/admin/login`, {
            email: 'admin@gmail.com',
            password: 'admin123'
        });
        if (!res.data.data.token) throw new Error('No admin token received');
    });

    // Register Clinic
    await testEndpoint('POST /auth/register/clinic - Register Clinic', async () => {
        const res = await axios.post(`${API_URL}/auth/register/clinic`, {
            name: 'Test Vet',
            email: `testclinic${Date.now()}@example.com`,
            password: 'password123',
            phone: '9876543210',
            clinicName: 'Test Veterinary Clinic',
            licenseNumber: `LIC${Date.now()}`
        });
        if (!res.data.data.token) throw new Error('No token received');
        clinicId = res.data.data.clinic?.id;
    });
}

// 3. Pet Management Tests
async function testPetManagement() {
    log.section('3. PET MANAGEMENT TESTS');

    const headers = { Authorization: `Bearer ${authToken}` };

    // Create Pet
    await testEndpoint('POST /pets - Create Pet', async () => {
        const res = await axios.post(`${API_URL}/pets`, {
            name: 'Buddy',
            species: 'Dog',
            breed: 'Golden Retriever',
            gender: 'Male',
            dateOfBirth: '2020-01-15',
            weight: { value: 30, unit: 'kg' },
            color: 'Golden'
        }, { headers });
        if (!res.data.data._id) throw new Error('Pet not created');
        petId = res.data.data._id;
    });

    // Get All Pets
    await testEndpoint('GET /pets - Get All Pets', async () => {
        const res = await axios.get(`${API_URL}/pets`, { headers });
        if (!Array.isArray(res.data.data)) throw new Error('Invalid response');
    });

    // Get Single Pet
    await testEndpoint(`GET /pets/:id - Get Pet Details`, async () => {
        if (!petId) throw new Error('No pet ID available');
        const res = await axios.get(`${API_URL}/pets/${petId}`, { headers });
        if (!res.data.data) throw new Error('Pet not found');
    });

    // Update Pet
    await testEndpoint('PUT /pets/:id - Update Pet', async () => {
        if (!petId) throw new Error('No pet ID available');
        const res = await axios.put(`${API_URL}/pets/${petId}`, {
            weight: { value: 32, unit: 'kg' }
        }, { headers });
        if (!res.data.data) throw new Error('Pet not updated');
    });
}

// 4. AI Features Tests
async function testAIFeatures() {
    log.section('4. AI FEATURES TESTS (Groq API - llama-3.1-8b-instant)');

    const headers = { Authorization: `Bearer ${authToken}` };

    // AI Chatbot
    await testEndpoint('POST /ai/chatbot - AI Pet Care Assistant', async () => {
        const res = await axios.post(`${API_URL}/ai/chatbot`, {
            message: 'What should I feed my dog?'
        }, { headers });
        if (!res.data.data.message) throw new Error('No AI response');
        log.info(`AI Response: ${res.data.data.message.substring(0, 100)}...`);
    });

    if (petId) {
        // AI Feeding Schedule
        await testEndpoint('POST /ai/feeding-schedule/:petId - Generate Feeding Schedule', async () => {
            const res = await axios.post(`${API_URL}/ai/feeding-schedule/${petId}`, {}, { headers });
            if (!res.data.data) throw new Error('No feeding schedule generated');
            log.info(`Daily Calories: ${res.data.data.dailyCalories || 'N/A'}`);
        });

        // AI Health Risk Prediction
        await testEndpoint('POST /ai/health-risk/:petId - Predict Health Risks', async () => {
            const res = await axios.post(`${API_URL}/ai/health-risk/${petId}`, {}, { headers });
            if (!res.data.data) throw new Error('No health risk prediction');
            log.info(`Risk Level: ${res.data.data.riskLevel || 'N/A'}`);
        });

        // AI Vaccination Plan
        await testEndpoint('POST /ai/vaccination-plan/:petId - Generate Vaccination Plan', async () => {
            const res = await axios.post(`${API_URL}/ai/vaccination-plan/${petId}`, {}, { headers });
            if (!res.data.data) throw new Error('No vaccination plan generated');
        });

        // AI Symptom Analysis
        await testEndpoint('POST /ai/analyze-symptoms/:petId - Analyze Symptoms', async () => {
            const res = await axios.post(`${API_URL}/ai/analyze-symptoms/${petId}`, {
                symptoms: ['lethargy', 'loss of appetite', 'vomiting']
            }, { headers });
            if (!res.data.data) throw new Error('No symptom analysis');
            log.info(`Urgency Level: ${res.data.data.urgencyLevel || 'N/A'}`);
        });
    }
}

// 5. Appointment Tests
async function testAppointments() {
    log.section('5. APPOINTMENT MANAGEMENT TESTS');

    const headers = { Authorization: `Bearer ${authToken}` };

    if (petId && clinicId) {
        // Create Appointment
        await testEndpoint('POST /appointments - Create Appointment', async () => {
            const res = await axios.post(`${API_URL}/appointments`, {
                pet: petId,
                clinic: clinicId,
                appointmentDate: '2026-02-15',
                appointmentTime: '10:00',
                appointmentType: 'Checkup',
                reason: 'Regular checkup'
            }, { headers });
            if (!res.data.data) throw new Error('Appointment not created');
            appointmentId = res.data.data._id;
        });
    }

    // Get Appointments
    await testEndpoint('GET /appointments - Get All Appointments', async () => {
        const res = await axios.get(`${API_URL}/appointments`, { headers });
        if (!Array.isArray(res.data.data)) throw new Error('Invalid response');
    });

    if (appointmentId) {
        // Update Appointment Status
        await testEndpoint('PUT /appointments/:id/status - Update Appointment Status', async () => {
            const res = await axios.put(`${API_URL}/appointments/${appointmentId}/status`, {
                status: 'Confirmed'
            }, { headers });
            if (!res.data.data) throw new Error('Status not updated');
        });
    }
}

// 6. Health Records Tests
async function testHealthRecords() {
    log.section('6. HEALTH RECORDS TESTS');

    const headers = { Authorization: `Bearer ${authToken}` };

    if (petId) {
        // Create Health Record
        await testEndpoint('POST /health - Create Health Record', async () => {
            const res = await axios.post(`${API_URL}/health`, {
                pet: petId,
                recordType: 'Checkup',
                date: new Date(),
                diagnosis: 'Healthy',
                treatment: 'None required'
            }, { headers });
            if (!res.data.data) throw new Error('Health record not created');
        });

        // Get Health Records for Pet
        await testEndpoint('GET /health/pet/:petId - Get Pet Health Records', async () => {
            const res = await axios.get(`${API_URL}/health/pet/${petId}`, { headers });
            if (!Array.isArray(res.data.data)) throw new Error('Invalid response');
        });
    }
}

// 7. Vaccination Tests
async function testVaccinations() {
    log.section('7. VACCINATION TESTS');

    const headers = { Authorization: `Bearer ${authToken}` };

    if (petId) {
        // Create Vaccination Record
        await testEndpoint('POST /vaccinations - Create Vaccination Record', async () => {
            const res = await axios.post(`${API_URL}/vaccinations`, {
                pet: petId,
                vaccineName: 'Rabies',
                vaccineType: 'Core',
                administeredDate: new Date(),
                nextDueDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
            }, { headers });
            if (!res.data.data) throw new Error('Vaccination record not created');
        });

        // Get Vaccinations for Pet
        await testEndpoint('GET /vaccinations/pet/:petId - Get Pet Vaccinations', async () => {
            const res = await axios.get(`${API_URL}/vaccinations/pet/${petId}`, { headers });
            if (!Array.isArray(res.data.data)) throw new Error('Invalid response');
        });

        // Get Upcoming Vaccinations
        await testEndpoint('GET /vaccinations/upcoming/:petId - Get Upcoming Vaccinations', async () => {
            const res = await axios.get(`${API_URL}/vaccinations/upcoming/${petId}`, { headers });
            if (!Array.isArray(res.data.data)) throw new Error('Invalid response');
        });
    }
}

// 8. Diet & Feeding Tests
async function testDietAndFeeding() {
    log.section('8. DIET & FEEDING TESTS');

    const headers = { Authorization: `Bearer ${authToken}` };

    if (petId) {
        // Create Diet Plan
        await testEndpoint('POST /diet - Create Diet Plan', async () => {
            const res = await axios.post(`${API_URL}/diet`, {
                pet: petId,
                planName: 'Healthy Diet Plan',
                planType: 'Custom',
                dailyCalories: 800,
                meals: [
                    {
                        mealTime: 'Breakfast',
                        time: '08:00',
                        foodItems: [{ name: 'Dog food', quantity: '2 cups', calories: 400 }]
                    }
                ]
            }, { headers });
            if (!res.data.data) throw new Error('Diet plan not created');
        });

        // Get Diet Plans
        await testEndpoint('GET /diet/pet/:petId - Get Pet Diet Plans', async () => {
            const res = await axios.get(`${API_URL}/diet/pet/${petId}`, { headers });
            if (!Array.isArray(res.data.data)) throw new Error('Invalid response');
        });

        // Create Feeding Log
        await testEndpoint('POST /diet/log - Create Feeding Log', async () => {
            const res = await axios.post(`${API_URL}/diet/log`, {
                pet: petId,
                mealTime: 'Breakfast',
                foodItems: [{ name: 'Dog food', quantity: '2 cups', calories: 400 }],
                totalCalories: 400,
                appetite: 'Good'
            }, { headers });
            if (!res.data.data) throw new Error('Feeding log not created');
        });
    }
}

// 9. Clinic Tests
async function testClinics() {
    log.section('9. CLINIC TESTS');

    const headers = { Authorization: `Bearer ${authToken}` };

    // Get All Clinics
    await testEndpoint('GET /clinic - Get All Clinics', async () => {
        const res = await axios.get(`${API_URL}/clinic`, { headers });
        if (!Array.isArray(res.data.data)) throw new Error('Invalid response');
    });

    if (clinicId) {
        // Get Single Clinic
        await testEndpoint('GET /clinic/:id - Get Clinic Details', async () => {
            const res = await axios.get(`${API_URL}/clinic/${clinicId}`, { headers });
            if (!res.data.data) throw new Error('Clinic not found');
        });
    }
}

// 10. Admin Tests
async function testAdmin() {
    log.section('10. ADMIN TESTS');

    // Get admin token
    const adminRes = await axios.post(`${API_URL}/auth/admin/login`, {
        email: 'admin@gmail.com',
        password: 'admin123'
    });
    const adminToken = adminRes.data.data.token;
    const headers = { Authorization: `Bearer ${adminToken}` };

    // Get Admin Stats
    await testEndpoint('GET /admin/stats - Get Platform Statistics', async () => {
        const res = await axios.get(`${API_URL}/admin/stats`, { headers });
        if (!res.data.data) throw new Error('No stats received');
        log.info(`Total Users: ${res.data.data.totalUsers || 0}`);
        log.info(`Total Clinics: ${res.data.data.totalClinics || 0}`);
        log.info(`Total Pets: ${res.data.data.totalPets || 0}`);
    });

    // Get All Users
    await testEndpoint('GET /admin/users - Get All Users', async () => {
        const res = await axios.get(`${API_URL}/admin/users`, { headers });
        if (!Array.isArray(res.data.data)) throw new Error('Invalid response');
    });

    // Get All Clinics
    await testEndpoint('GET /admin/clinics - Get All Clinics', async () => {
        const res = await axios.get(`${API_URL}/admin/clinics`, { headers });
        if (!Array.isArray(res.data.data)) throw new Error('Invalid response');
    });
}

// Run all tests
async function runAllTests() {
    console.log('\n');
    log.section('🧪 SMART PET CARE API TESTING SUITE');
    log.info('Testing API with Groq AI (llama-3.1-8b-instant model)');
    log.info('API URL: http://localhost:5000/api');
    console.log('\n');

    try {
        await testHealthCheck();
        await testAuthentication();
        await testPetManagement();
        await testAIFeatures();
        await testAppointments();
        await testHealthRecords();
        await testVaccinations();
        await testDietAndFeeding();
        await testClinics();
        await testAdmin();

        // Summary
        log.section('📊 TEST SUMMARY');
        console.log(`Total Tests: ${totalTests}`);
        console.log(`${colors.green}Passed: ${passedTests}${colors.reset}`);
        console.log(`${colors.red}Failed: ${failedTests}${colors.reset}`);
        console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(2)}%`);

        if (failedTests === 0) {
            log.success('\n🎉 ALL TESTS PASSED! API is fully functional!');
        } else {
            log.error(`\n⚠️  ${failedTests} test(s) failed. Please review the errors above.`);
        }

    } catch (error) {
        log.error(`Fatal error: ${error.message}`);
    }
}

// Run tests
runAllTests();
