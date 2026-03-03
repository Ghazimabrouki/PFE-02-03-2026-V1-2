import { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, Bot, User, Loader } from 'lucide-react';
import axios from 'axios';

export default function AIAssistant() {
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: 'Hello! I\'m your SOC AI Assistant. I can help you:\n\n• Explain security state of any asset\n• Analyze why alerts are triggered\n• Suggest hardening measures\n• Simulate attack impact\n• Answer questions about incidents\n\nWhat would you like to know?',
            timestamp: new Date(),
        },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMsg = { role: 'user', content: input, timestamp: new Date() };
        setMessages((prev) => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const { data } = await axios.post('/api/ai/chat', { message: input }, { timeout: 60000 });
            const aiMsg = { role: 'assistant', content: data.response || 'No response', timestamp: new Date() };
            setMessages((prev) => [...prev, aiMsg]);
        } catch (err) {
            const errMsg = {
                role: 'assistant',
                content: `Error: ${err.response?.data?.error || err.message}`,
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, errMsg]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
            <div className="page-header" style={{ marginBottom: 16 }}>
                <div className="page-header-left">
                    <h1>🧠 AI Assistant</h1>
                    <p>Chat with your SOC — Context-aware security intelligence</p>
                </div>
            </div>

            {/* Chat Container */}
            <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
                {/* Messages */}
                <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {messages.map((msg, idx) => (
                        <div
                            key={idx}
                            style={{
                                display: 'flex',
                                gap: 12,
                                alignItems: 'flex-start',
                                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                            }}
                        >
                            {/* Avatar */}
                            <div
                                style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: '50%',
                                    background: msg.role === 'user' ? 'var(--primary-dim)' : 'var(--secondary-dim)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                }}
                            >
                                {msg.role === 'user' ? <User size={18} color="var(--primary)" /> : <Bot size={18} color="var(--secondary)" />}
                            </div>

                            {/* Message Bubble */}
                            <div
                                style={{
                                    maxWidth: '70%',
                                    padding: 12,
                                    borderRadius: 12,
                                    background: msg.role === 'user' ? 'var(--primary-dim)' : 'var(--bg-surface)',
                                    border: msg.role === 'user' ? '1px solid var(--primary)' : '1px solid var(--border)',
                                }}
                            >
                                <div style={{ fontSize: '0.875rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 6 }}>
                                    {msg.timestamp.toLocaleTimeString()}
                                </div>
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                            <div
                                style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: '50%',
                                    background: 'var(--secondary-dim)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <Bot size={18} color="var(--secondary)" />
                            </div>
                            <div style={{ padding: 12, borderRadius: 12, background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
                                <Loader size={16} className="spin" style={{ color: 'var(--text-muted)' }} />
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div style={{ borderTop: '1px solid var(--border)', padding: 16, background: 'var(--bg-surface)' }}>
                    <div style={{ display: 'flex', gap: 10 }}>
                        <textarea
                            className="input"
                            rows={2}
                            placeholder="Ask me anything about your security posture..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            disabled={loading}
                            style={{ flex: 1, resize: 'none' }}
                        />
                        <button
                            className="btn btn-primary"
                            onClick={handleSend}
                            disabled={!input.trim() || loading}
                            style={{ alignSelf: 'flex-end' }}
                        >
                            <Send size={16} />
                        </button>
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 8 }}>
                        Press Enter to send, Shift+Enter for new line
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div style={{ marginTop: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[
                    'Explain security state of server-01',
                    'Why is this container risky?',
                    'Suggest hardening for Kubernetes cluster',
                    'What happens if I ignore this incident?',
                ].map((q) => (
                    <button
                        key={q}
                        className="btn btn-ghost btn-sm"
                        onClick={() => setInput(q)}
                        disabled={loading}
                        style={{ fontSize: '0.75rem' }}
                    >
                        {q}
                    </button>
                ))}
            </div>
        </div>
    );
}
