import { useState } from 'react';
import { Brain, Send } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const AIChatbot = () => {
    const [messages, setMessages] = useState([{ role: 'assistant', content: 'Hello! I\'m your AI pet care assistant. How can I help you today?' }]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSend = async () => {
        if (!input.trim()) return;
        const userMessage = { role: 'user', content: input };
        setMessages([...messages, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const res = await api.post('/ai/chatbot', { message: input });
            setMessages(prev => [...prev, { role: 'assistant', content: res.data.data.message }]);
        } catch (error) {
            toast.error('Failed to get AI response');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen p-8">
            <div className="max-w-4xl mx-auto">
                <div className="card p-8 h-[80vh] flex flex-col">
                    <div className="flex items-center gap-3 mb-6">
                        <Brain className="w-8 h-8 text-primary-600" />
                        <h1 className="text-3xl font-bold gradient-text">AI Pet Care Assistant</h1>
                    </div>

                    <div className="flex-1 overflow-y-auto mb-6 space-y-4">
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[70%] p-4 rounded-2xl ${msg.role === 'user' ? 'bg-primary-600 text-white' : 'bg-gray-100'}`}>
                                    {msg.content}
                                </div>
                            </div>
                        ))}
                        {loading && <div className="flex justify-start"><div className="bg-gray-100 p-4 rounded-2xl">Thinking...</div></div>}
                    </div>

                    <div className="flex gap-2">
                        <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSend()} placeholder="Ask me anything about pet care..." className="input-field flex-1" />
                        <button onClick={handleSend} disabled={loading} className="btn-primary px-6">
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIChatbot;
