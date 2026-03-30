import axios from 'axios';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

class AIService {
    // Read API key dynamically from environment
    get apiKey() {
        return process.env.GROK_API_KEY;
    }

    async generateCompletion(prompt, systemMessage = 'You are a helpful AI assistant specialized in pet care and veterinary advice.') {
        try {
            const response = await axios.post(
                GROQ_API_URL,
                {
                    messages: [
                        {
                            role: 'system',
                            content: systemMessage
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    model: 'llama-3.1-8b-instant',
                    stream: false,
                    temperature: 0.7,
                    max_tokens: 1024
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${this.apiKey}`
                    }
                }
            );

            return response.data.choices[0].message.content;
        } catch (error) {
            console.error('=== Groq API Error - Full Details ===');
            console.error('Status:', error.response?.status);
            console.error('Error Data:', JSON.stringify(error.response?.data, null, 2));
            console.error('Error Message:', error.message);
            console.error('=====================================');
            throw new Error('Failed to generate AI response');
        }
    }

    // Generate personalized feeding schedule
    async generateFeedingSchedule(petData) {
        const prompt = `Generate a detailed feeding schedule for a pet with the following details:
    - Species: ${petData.species}
    - Breed: ${petData.breed || 'Mixed'}
    - Age: ${petData.age.years} years ${petData.age.months} months
    - Weight: ${petData.weight.value} ${petData.weight.unit}
    - Medical Conditions: ${petData.medicalConditions?.map(c => c.condition).join(', ') || 'None'}
    - Allergies: ${petData.allergies?.map(a => a.allergen).join(', ') || 'None'}
    
    Provide a JSON response with the following structure:
    {
      "dailyCalories": number,
      "meals": [
        {
          "mealTime": "Breakfast/Lunch/Dinner/Snack",
          "time": "HH:MM",
          "foodItems": [
            {
              "name": "food name",
              "quantity": "amount with unit",
              "calories": number
            }
          ],
          "instructions": "feeding instructions"
        }
      ],
      "supplements": [
        {
          "name": "supplement name",
          "dosage": "amount",
          "frequency": "daily/weekly",
          "purpose": "health benefit"
        }
      ],
      "recommendations": "general feeding advice"
    }`;

        const systemMessage = 'You are an expert veterinary nutritionist. Provide scientifically accurate, species-specific feeding recommendations in valid JSON format only.';

        const response = await this.generateCompletion(prompt, systemMessage);

        try {
            // Extract JSON from response
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            throw new Error('Invalid JSON response');
        } catch (error) {
            console.error('Failed to parse AI response:', error);
            return this.getDefaultFeedingSchedule(petData);
        }
    }

    // Health risk prediction
    async predictHealthRisks(petData, healthHistory) {
        const prompt = `Analyze the health risks for a pet with the following profile:
    
    Pet Details:
    - Species: ${petData.species}
    - Breed: ${petData.breed || 'Mixed'}
    - Age: ${petData.age.years} years ${petData.age.months} months
    - Weight: ${petData.weight.value} ${petData.weight.unit}
    - Medical Conditions: ${petData.medicalConditions?.map(c => c.condition).join(', ') || 'None'}
    
    Recent Health History:
    ${healthHistory.map(h => `- ${h.recordType}: ${h.diagnosis || h.symptoms?.join(', ')}`).join('\n')}
    
    Provide a JSON response with:
    {
      "riskLevel": "Low/Medium/High",
      "identifiedRisks": [
        {
          "risk": "risk name",
          "probability": "percentage",
          "severity": "Low/Medium/High",
          "description": "detailed explanation"
        }
      ],
      "preventiveMeasures": ["measure 1", "measure 2"],
      "recommendedTests": ["test 1", "test 2"],
      "urgency": "Routine/Monitor/Immediate"
    }`;

        const systemMessage = 'You are a veterinary AI assistant specialized in predictive health analytics. Provide evidence-based risk assessments in valid JSON format.';

        const response = await this.generateCompletion(prompt, systemMessage);

        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            throw new Error('Invalid JSON response');
        } catch (error) {
            console.error('Failed to parse AI response:', error);
            return this.getDefaultRiskAssessment();
        }
    }

    // Vaccination reminder logic
    async generateVaccinationPlan(petData, vaccinationHistory) {
        const prompt = `Create a vaccination schedule for:
    - Species: ${petData.species}
    - Age: ${petData.age.years} years ${petData.age.months} months
    - Previous Vaccinations: ${vaccinationHistory.map(v => `${v.vaccineName} (${new Date(v.administeredDate).toLocaleDateString()})`).join(', ') || 'None'}
    
    Provide a JSON response with:
    {
      "upcomingVaccinations": [
        {
          "vaccineName": "name",
          "vaccineType": "Core/Non-Core",
          "recommendedDate": "YYYY-MM-DD",
          "importance": "Critical/Recommended/Optional",
          "description": "purpose and benefits"
        }
      ],
      "overdueVaccinations": [],
      "generalAdvice": "vaccination guidance"
    }`;

        const systemMessage = 'You are a veterinary immunology expert. Provide species-specific vaccination schedules based on current veterinary guidelines in valid JSON format.';

        const response = await this.generateCompletion(prompt, systemMessage);

        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            throw new Error('Invalid JSON response');
        } catch (error) {
            console.error('Failed to parse AI response:', error);
            return { upcomingVaccinations: [], overdueVaccinations: [], generalAdvice: 'Please consult with your veterinarian for a personalized vaccination plan.' };
        }
    }

    // Symptom analysis
    async analyzeSymptoms(symptoms, petData) {
        const prompt = `Analyze these symptoms for a ${petData.species} (${petData.breed || 'Mixed breed'}):
    Symptoms: ${symptoms.join(', ')}
    Age: ${petData.age.years} years ${petData.age.months} months
    
    Provide a JSON response with:
    {
      "possibleConditions": [
        {
          "condition": "name",
          "probability": "percentage",
          "severity": "Mild/Moderate/Severe",
          "description": "explanation"
        }
      ],
      "urgencyLevel": "Low/Medium/High/Emergency",
      "recommendedActions": ["action 1", "action 2"],
      "whenToSeeVet": "timing guidance",
      "homeCareTips": ["tip 1", "tip 2"]
    }`;

        const systemMessage = 'You are a veterinary diagnostic AI. Provide symptom analysis for educational purposes only. Always recommend professional veterinary consultation for accurate diagnosis.';

        const response = await this.generateCompletion(prompt, systemMessage);

        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            throw new Error('Invalid JSON response');
        } catch (error) {
            console.error('Failed to parse AI response:', error);
            return {
                possibleConditions: [],
                urgencyLevel: 'Medium',
                recommendedActions: ['Consult with a veterinarian'],
                whenToSeeVet: 'As soon as possible',
                homeCareTips: []
            };
        }
    }

    // Pet care chatbot
    async chatbot(message, context = {}) {
        const contextInfo = context.petData ? `
    Current pet context:
    - Species: ${context.petData.species}
    - Age: ${context.petData.age?.years || 0} years
    - Name: ${context.petData.name}
    ` : '';

        const prompt = `${contextInfo}\n\nUser question: ${message}`;

        const systemMessage = 'You are a friendly and knowledgeable pet care assistant. Provide helpful, accurate advice about pet health, nutrition, behavior, and general care. Always recommend consulting a veterinarian for medical concerns.';

        return await this.generateCompletion(prompt, systemMessage);
    }

    // Default fallback responses
    getDefaultFeedingSchedule(petData) {
        return {
            dailyCalories: 500,
            meals: [
                {
                    mealTime: 'Breakfast',
                    time: '08:00',
                    foodItems: [{ name: 'Premium pet food', quantity: '1 cup', calories: 250 }],
                    instructions: 'Feed in the morning'
                },
                {
                    mealTime: 'Dinner',
                    time: '18:00',
                    foodItems: [{ name: 'Premium pet food', quantity: '1 cup', calories: 250 }],
                    instructions: 'Feed in the evening'
                }
            ],
            supplements: [],
            recommendations: 'Please consult with a veterinarian for a personalized feeding plan.'
        };
    }

    getDefaultRiskAssessment() {
        return {
            riskLevel: 'Low',
            identifiedRisks: [],
            preventiveMeasures: ['Regular checkups', 'Balanced diet', 'Regular exercise'],
            recommendedTests: [],
            urgency: 'Routine'
        };
    }
}

export default new AIService();
