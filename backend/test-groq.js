import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const GROQ_API_KEY = process.env.GROK_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

console.log('\n🧪 Testing Groq API Connection\n');
console.log('API Key:', GROQ_API_KEY ? `${GROQ_API_KEY.substring(0, 10)}...` : 'NOT FOUND');
console.log('API URL:', GROQ_API_URL);
console.log('Model: llama-3.1-8b-instant\n');

async function testGroqAPI() {
    try {
        console.log('Sending test request to Groq API...\n');

        const response = await axios.post(
            GROQ_API_URL,
            {
                messages: [
                    {
                        role: 'system',
                        content: 'You are a helpful pet care assistant.'
                    },
                    {
                        role: 'user',
                        content: 'What should I feed my dog? Give a brief answer in 2 sentences.'
                    }
                ],
                model: 'llama-3.1-8b-instant',
                temperature: 0.7,
                max_tokens: 150
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${GROQ_API_KEY}`
                }
            }
        );

        console.log('✅ SUCCESS! Groq API is working!\n');
        console.log('Response:', response.data.choices[0].message.content);
        console.log('\nModel used:', response.data.model);
        console.log('Tokens used:', response.data.usage);

    } catch (error) {
        console.log('❌ ERROR! Groq API failed!\n');

        if (error.response) {
            console.log('Status:', error.response.status);
            console.log('Error:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.log('Error:', error.message);
        }
    }
}

testGroqAPI();
