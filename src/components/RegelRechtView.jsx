import React, { useState, useEffect, useRef } from 'react';
import { AgencyAgents } from './AgencyAgents';

// --- Error Boundary ---
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }
    static getDerivedStateFromError(error) { return { hasError: true }; }
    componentDidCatch(error, errorInfo) { console.error("RegelRecht Crash:", error, errorInfo); }
    render() {
        if (this.state.hasError) return <div style={{ padding: '20px', color: 'red' }}>⚠️ Er is een fout opgetreden. Ververs de pagina.</div>;
        return this.props.children;
    }
}

// --- Main Component ---
const RegelRechtView = () => {
    // State
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [regulations, setRegulations] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const messagesEndRef = useRef(null);

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isProcessing]);

    // --- 1. Initialization (Simple, Linear) ---
    useEffect(() => {
        let mounted = true;

        const runInit = async () => {
            if (!mounted) return;
            setMessages(prev => [...prev, { type: 'system', text: '🔄 Verbinding maken met overheidsinstanties...' }]);

            await new Promise(r => setTimeout(r, 800));
            if (!mounted) return;

            setMessages(prev => [...prev, { type: 'system', text: '✅ Verbonden met UWV, Belastingdienst, Gemeente, SVB.' }]);

            await new Promise(r => setTimeout(r, 500));
            if (!mounted) return;

            setMessages(prev => [...prev, { type: 'ai', text: 'Systeem gereed. Vertel mij uw situatie (bijv. "Ik ben ontslagen"), dan zoek ik uit waar u recht op heeft.' }]);
        };

        runInit();

        return () => { mounted = false; };
    }, []);

    // --- 2. Interaction Logic ---
    const handleSendMessage = async () => {
        if (!inputValue.trim() || isProcessing) return;

        const text = inputValue;
        setInputValue('');
        setIsProcessing(true);

        // 1. User Message
        setMessages(prev => [...prev, { type: 'user', text: text }]);

        // 2. Analysis "Thinking"
        await new Promise(r => setTimeout(r, 600));
        setMessages(prev => [...prev, { type: 'system', text: '🔎 Analyseren van situatie...' }]);

        // 3. Get Results
        await new Promise(r => setTimeout(r, 1000));

        let allResults = [];
        const agents = Object.values(AgencyAgents);

        for (const agent of agents) {
            try {
                const results = await agent.analyze(text);
                if (results && results.length > 0) {
                    const enriched = results.map(r => ({
                        ...r,
                        org: agent.name,
                        icon: agent.icon,
                        color: agent.color,
                        status: 'ready'
                    }));
                    allResults = [...allResults, ...enriched];
                }
            } catch (e) {
                console.error("Agent error:", e);
            }
        }

        // 4. Show Results
        if (allResults.length > 0) {
            const unique = [];
            const ids = new Set();
            allResults.forEach(r => {
                if (!ids.has(r.id)) {
                    ids.add(r.id);
                    unique.push(r);
                }
            });

            setRegulations(unique);
            setMessages(prev => [...prev, { type: 'ai', text: `Ik heb ${unique.length} regelingen gevonden die mogelijk op u van toepassing zijn.` }]);
        } else {
            setMessages(prev => [...prev, { type: 'ai', text: 'Ik heb op basis hiervan geen directe regelingen gevonden. Kunt u iets meer details geven?' }]);
        }

        setIsProcessing(false);
    };

    // --- 3. Application Logic ---
    const handleApply = (reg) => {
        setMessages(prev => [...prev, { type: 'user', text: `Ik wil ${reg.title} aanvragen.` }]);

        setTimeout(() => {
            setMessages(prev => [...prev, { type: 'ai', text: `Ik start de aanvraag voor **${reg.title}** bij ${reg.org}.` }]);

            setTimeout(() => {
                setMessages(prev => [...prev, { type: 'system', text: `✅ Aanvraag succesvol ingediend bij ${reg.org}.` }]);
                setRegulations(prev => prev.map(r => r.id === reg.id ? { ...r, status: 'Aangevraagd' } : r));
            }, 1500);
        }, 800);
    };

    return (
        <ErrorBoundary>
            <div className="regelrecht-container">
                <style>{`
                    .regelrecht-container {
                        display: flex;
                        height: 100%;
                        background: #f0f2f5;
                        font-family: 'Segoe UI', sans-serif;
                    }
                    .chat-section {
                        flex: 1;
                        display: flex;
                        flex-direction: column;
                        border-right: 1px solid #ddd;
                        background: white;
                    }
                    .rights-section {
                        width: 400px;
                        background: #f8f9fa;
                        padding: 20px;
                        overflow-y: auto;
                        border-left: 1px solid #e0e0e0;
                    }
                    .messages-area {
                        flex: 1;
                        padding: 20px;
                        overflow-y: auto;
                        display: flex;
                        flex-direction: column;
                        gap: 12px;
                    }
                    .message-bubble {
                        max-width: 80%;
                        padding: 12px 16px;
                        border-radius: 12px;
                        line-height: 1.5;
                        position: relative;
                        font-size: 0.95rem;
                    }
                    .message-bubble.ai {
                        background: #e3f2fd;
                        color: #0d47a1;
                        align-self: flex-start;
                        border-bottom-left-radius: 2px;
                    }
                    .message-bubble.user {
                        background: #1976d2;
                        color: white;
                        align-self: flex-end;
                        border-bottom-right-radius: 2px;
                        margin-left: auto;
                    }
                    .message-bubble.system {
                        background: #f5f5f5;
                        color: #666;
                        align-self: center;
                        text-align: center;
                        font-size: 0.85rem;
                        width: 90%;
                        border: 1px dashed #ccc;
                        padding: 8px;
                    }
                    .input-area {
                        padding: 20px;
                        border-top: 1px solid #eee;
                        display: flex;
                        gap: 12px;
                        background: white;
                    }
                    .input-field {
                        flex: 1;
                        padding: 12px;
                        border: 1px solid #ddd;
                        border-radius: 8px;
                        font-size: 1rem;
                        outline: none;
                        transition: border-color 0.2s;
                    }
                    .input-field:focus {
                        border-color: #1976d2;
                    }
                    .send-btn {
                        padding: 0 24px;
                        background: #1976d2;
                        color: white;
                        border: none;
                        border-radius: 8px;
                        cursor: pointer;
                        font-weight: 600;
                        transition: background 0.2s;
                    }
                    .send-btn:hover { background: #1565c0; }
                    .send-btn:disabled { background: #ccc; cursor: not-allowed; }

                    /* Rights Cards */
                    .regulation-card {
                        background: white;
                        padding: 16px;
                        border-radius: 12px;
                        margin-bottom: 16px;
                        box-shadow: 0 2px 8px rgba(0,0,0,0.05);
                        border: 1px solid #eee;
                        transition: transform 0.2s, box-shadow 0.2s;
                    }
                    .regulation-card:hover {
                        transform: translateY(-2px);
                        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                    }
                    .reg-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: flex-start;
                        margin-bottom: 12px;
                    }
                    .reg-title { font-weight: 700; color: #333; font-size: 1.1rem; }
                    .reg-org { font-size: 0.85rem; color: #666; margin-top: 2px; }
                    .reg-icon { font-size: 1.5rem; }
                    
                    .reg-amount { 
                        font-size: 1.5rem; 
                        font-weight: 700; 
                        color: #1976d2; 
                        margin-bottom: 4px;
                    }
                    .reg-freq { font-size: 0.85rem; color: #888; margin-bottom: 12px; }
                    .reg-desc { font-size: 0.9rem; color: #555; line-height: 1.5; margin-bottom: 16px; }
                    
                    .apply-btn {
                        width: 100%;
                        padding: 10px;
                        background: #4caf50;
                        color: white;
                        border: none;
                        border-radius: 8px;
                        font-weight: 600;
                        cursor: pointer;
                        transition: background 0.2s;
                    }
                    .apply-btn:hover { background: #43a047; }
                    
                    .status-badge {
                        display: block;
                        width: 100%;
                        padding: 10px;
                        background: #e8f5e9;
                        color: #2e7d32;
                        text-align: center;
                        border-radius: 8px;
                        font-weight: 600;
                        border: 1px solid #c8e6c9;
                    }
                    
                    .typing-indicator {
                        align-self: center;
                        color: #999;
                        font-size: 0.85rem;
                        font-style: italic;
                        animation: pulse 1.5s infinite;
                    }
                    @keyframes pulse { 0% { opacity: 0.5; } 50% { opacity: 1; } 100% { opacity: 0.5; } }

                    /* Agency Scope Bar */
                    .agency-scope-bar {
                        padding: 10px 20px;
                        background: #fff;
                        border-bottom: 1px solid #eee;
                        display: flex;
                        align-items: center;
                        gap: 15px;
                        overflow-x: auto;
                    }
                    .scope-label {
                        font-size: 0.8rem;
                        color: #888;
                        font-weight: 600;
                        text-transform: uppercase;
                        white-space: nowrap;
                    }
                    .scope-item {
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        width: 36px;
                        height: 36px;
                        background: #f9f9f9;
                        border-radius: 50%;
                        border: 1px solid #eee;
                        padding: 4px;
                        font-size: 1.2rem;
                        transition: transform 0.2s;
                    }
                    .scope-item:hover { transform: scale(1.1); border-color: #ccc; }
                `}</style>

                {/* Chat Section */}
                <div className="chat-section">
                    {/* Agency Scope Bar */}
                    <div className="agency-scope-bar">
                        <span className="scope-label">Verbonden met:</span>
                        {Object.values(AgencyAgents).map(agent => (
                            <div key={agent.id} className="scope-item" title={agent.name}>
                                {agent.icon}
                            </div>
                        ))}
                    </div>

                    <div className="messages-area">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`message-bubble ${msg.type}`}>
                                {msg.text}
                            </div>
                        ))}
                        {isProcessing && (
                            <div className="typing-indicator">... aan het typen ...</div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="input-area">
                        <input
                            className="input-field"
                            placeholder="Typ uw situatie..."
                            value={inputValue}
                            onChange={e => setInputValue(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                            disabled={isProcessing}
                        />
                        <button
                            className="send-btn"
                            onClick={handleSendMessage}
                            disabled={isProcessing}
                        >
                            Verstuur
                        </button>
                    </div>
                </div>

                {/* Rights Section */}
                <div className="rights-section">
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#333', marginBottom: '20px' }}>Uw Rechten</h2>

                    {regulations.length === 0 ? (
                        <div style={{ textAlign: 'center', color: '#888', marginTop: '40px', fontStyle: 'italic' }}>
                            Nog geen regelingen gevonden.
                        </div>
                    ) : (
                        regulations.map(reg => (
                            <div key={reg.id} className="regulation-card">
                                <div className="reg-header">
                                    <div>
                                        <div className="reg-title">{reg.title}</div>
                                        <div className="reg-org">{reg.org}</div>
                                    </div>
                                    <div className="reg-icon">{reg.icon}</div>
                                </div>
                                <div className="reg-amount">{reg.amount}</div>
                                <div className="reg-freq">{reg.frequency}</div>
                                <p className="reg-desc">{reg.description}</p>
                                {reg.status === 'ready' ? (
                                    <button className="apply-btn" onClick={() => handleApply(reg)}>
                                        Direct Aanvragen
                                    </button>
                                ) : (
                                    <div className="status-badge">✓ Aangevraagd</div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </ErrorBoundary>
    );
};

export default RegelRechtView;
