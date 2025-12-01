import React, { useState, useEffect, useRef } from 'react';
import { AgencyAgents } from './AgencyAgents';

// --- Error Boundary ---
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }
    static getDerivedStateFromError(error) { return { hasError: true }; }
    componentDidCatch(error, errorInfo) { console.error("GovIntake Crash:", error, errorInfo); }
    render() {
        if (this.state.hasError) return <div style={{ padding: '20px', color: 'red' }}>⚠️ Er is een fout opgetreden. Ververs de pagina.</div>;
        return this.props.children;
    }
}

// --- Main Component ---
const GovernmentIntake = () => {
    // State
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loginStep, setLoginStep] = useState('start'); // start, scanning, success
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [regulations, setRegulations] = useState([]);
    const [userData, setUserData] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const messagesEndRef = useRef(null);

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isProcessing]);

    // --- 1. Initialization (Intelligent Data Fetch) - Triggered AFTER Login ---
    useEffect(() => {
        if (!isLoggedIn) return; // Only run after login

        let mounted = true;

        const runInit = async () => {
            if (!mounted) return;
            // Initial System Messages
            setMessages([
                { type: 'system', text: '🔒 Beveiligde verbinding maken met DigiD...' }
            ]);
            await new Promise(r => setTimeout(r, 800));

            if (!mounted) return;
            setMessages(prev => [...prev, { type: 'system', text: '📂 Gegevens ophalen uit Basisregistratie Personen (BRP)...' }]);
            await new Promise(r => setTimeout(r, 800));

            // Simulate Data Fetch
            if (mounted) {
                setUserData({
                    personal: {
                        name: 'J. de Vries',
                        bsn: '1234.56.789',
                        dob: '12-05-1989',
                        nationality: 'Nederlandse',
                        address: 'Kerkstraat 12, 1011 AA Amsterdam'
                    },
                    status: {
                        civil: 'Gehuwd',
                        partner: 'S. de Vries-Jansen',
                        children: ['Emma (4)', 'Lucas (2)']
                    },
                    work: {
                        employer: 'Tech Solutions BV',
                        contract: 'Onbepaalde tijd',
                        hours: '36 uur/week',
                        income: '€ 2.850,00',
                        history: '12 jaar arbeidsverleden'
                    },
                    assets: {
                        housing: 'Koopwoning (WOZ € 350.000)',
                        savings: '€ 12.450,00',
                        vehicle: 'Personenauto (2018)',
                        debt: 'Studielening (€ 8.500)'
                    }
                });
                setMessages(prev => [...prev, { type: 'system', text: '✅ Persoonsgegevens geladen.' }]);
            }

            await new Promise(r => setTimeout(r, 600));
            if (!mounted) return;

            setMessages(prev => [...prev, { type: 'system', text: '🔄 Koppelen met Belastingdienst & UWV voor inkomensgegevens...' }]);
            await new Promise(r => setTimeout(r, 800));

            if (mounted) {
                setMessages(prev => [...prev, {
                    type: 'ai',
                    text: 'Goedemiddag. Ik ben uw persoonlijke overheidsassistent. Ik heb uw basisgegevens alvast opgehaald (zie links). Wat is de wijziging in uw situatie die u wilt doorgeven?'
                }]);
            }
        };

        runInit();

        return () => { mounted = false; };
    }, [isLoggedIn]); // Depend on isLoggedIn

    // --- DigiD Login Handler ---
    const handleDigiDLogin = () => {
        setLoginStep('scanning');
        setTimeout(() => {
            setLoginStep('success');
            setTimeout(() => {
                setIsLoggedIn(true);
            }, 800);
        }, 1500);
    };

    // --- 2. Interaction Logic ---
    const handleSendMessage = async (textOverride) => {
        const text = textOverride || inputValue;
        if (!text.trim() || isProcessing) return;

        setInputValue('');
        setIsProcessing(true);

        // 1. User Message
        setMessages(prev => [...prev, { type: 'user', text: text }]);

        // 2. Analysis "Thinking"
        await new Promise(r => setTimeout(r, 600));
        setMessages(prev => [...prev, { type: 'system', text: '⚙️ Impactanalyse starten over alle domeinen...' }]);

        // 3. Check all agencies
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
            setMessages(prev => [...prev, { type: 'ai', text: `Op basis van uw situatie ("${text}") heb ik de volgende rechten en plichten voor u gevonden.` }]);
        } else {
            setMessages(prev => [...prev, { type: 'ai', text: 'Ik zie geen directe impact op uw rechten of plichten voor deze specifieke wijziging. Heeft u nog andere details die van belang kunnen zijn?' }]);
        }

        setIsProcessing(false);
    };

    // --- 3. Application Logic ---
    const handleApply = (reg) => {
        setMessages(prev => [...prev, { type: 'user', text: `Start aanvraag voor ${reg.title}.` }]);

        setTimeout(() => {
            setMessages(prev => [...prev, { type: 'ai', text: `Ik zet de aanvraag klaar bij ${reg.org}. Een moment...` }]);

            setTimeout(() => {
                setMessages(prev => [...prev, { type: 'system', text: `🚀 Aanvraag verstuurd naar ${reg.org} API...` }]);

                setTimeout(() => {
                    setMessages(prev => [...prev, { type: 'system', text: `✅ Bevestiging ontvangen: Dossier #${Math.floor(Math.random() * 10000)} aangemaakt.` }]);
                    setRegulations(prev => prev.map(r => r.id === reg.id ? { ...r, status: 'Aangevraagd' } : r));
                }, 1200);
            }, 1000);
        }, 600);
    };

    const suggestions = [
        "Ik ben mijn baan kwijtgeraakt",
        "Mijn inkomen is gedaald",
        "Ik verwacht een kind",
        "Ik heb schulden"
    ];

    if (!isLoggedIn) {
        return (
            <div className="digid-login-container">
                <style>{`
                    .digid-login-container {
                        display: flex; flex-direction: column; align-items: center; justify-content: center;
                        height: 100vh; width: 100vw; background: #f0f2f5; font-family: 'Segoe UI', sans-serif;
                    }
                    .digid-card {
                        background: white; width: 400px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;
                    }
                    .digid-header {
                        background: #ff6200; padding: 20px; display: flex; align-items: center; gap: 12px;
                    }
                    .digid-logo { width: 40px; height: 40px; background: white; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #ff6200; font-size: 1.2rem; }
                    .digid-title { color: white; font-size: 1.2rem; font-weight: 600; }
                    .digid-body { padding: 30px; display: flex; flex-direction: column; gap: 20px; }
                    .login-btn {
                        background: #01689b; color: white; border: none; padding: 12px; border-radius: 4px; font-size: 1rem; font-weight: 600; cursor: pointer; transition: background 0.2s;
                    }
                    .login-btn:hover { background: #005a87; }
                    .qr-placeholder {
                        width: 150px; height: 150px; background: #eee; margin: 0 auto; display: flex; align-items: center; justify-content: center; color: #888; border: 2px dashed #ccc;
                    }
                    .spinner-orange {
                        width: 24px; height: 24px; border: 3px solid #ffe0cc; border-top: 3px solid #ff6200; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto;
                    }
                    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                `}</style>
                <div className="digid-card">
                    <div className="digid-header">
                        <div className="digid-logo">D</div>
                        <div className="digid-title">DigiD</div>
                    </div>
                    <div className="digid-body">
                        {loginStep === 'start' && (
                            <>
                                <h3 style={{ margin: 0, color: '#333' }}>Inloggen</h3>
                                <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>Log veilig in met uw DigiD app of gebruikersnaam.</p>
                                <div className="qr-placeholder">QR Code</div>
                                <button className="login-btn" onClick={handleDigiDLogin}>Inloggen met DigiD</button>
                            </>
                        )}
                        {loginStep === 'scanning' && (
                            <div style={{ textAlign: 'center', padding: '20px' }}>
                                <div className="spinner-orange" style={{ width: '40px', height: '40px', marginBottom: '16px' }}></div>
                                <p>Gegevens controleren...</p>
                            </div>
                        )}
                        {loginStep === 'success' && (
                            <div style={{ textAlign: 'center', padding: '20px', color: '#398646' }}>
                                <div style={{ fontSize: '3rem', marginBottom: '10px' }}>✓</div>
                                <p style={{ fontWeight: 'bold' }}>Succesvol ingelogd</p>
                                <p style={{ fontSize: '0.9rem', color: '#666' }}>U wordt doorgestuurd...</p>
                            </div>
                        )}
                    </div>
                </div>
                <div style={{ marginTop: '20px', color: '#888', fontSize: '0.8rem' }}>Veilig inloggen bij de Rijksoverheid</div>
            </div>
        );
    }

    return (
        <ErrorBoundary>
            <div className="gov-intake-container">
                <style>{`
                    :root {
                        --primary-color: #0052cc;
                        --bg-color: #f4f5f7;
                        --panel-bg: rgba(255, 255, 255, 0.85);
                        --glass-border: 1px solid rgba(255, 255, 255, 0.5);
                        --shadow-soft: 0 8px 32px rgba(0, 0, 0, 0.05);
                    }

                    .gov-intake-container {
                        display: flex;
                        height: 100vh;
                        width: 100vw;
                        background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
                        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                        overflow: hidden;
                        padding: 20px;
                        gap: 20px;
                        box-sizing: border-box;
                    }
                    
                    /* Glassmorphism Panels */
                    .glass-panel {
                        background: var(--panel-bg);
                        backdrop-filter: blur(12px);
                        -webkit-backdrop-filter: blur(12px);
                        border-radius: 24px;
                        border: var(--glass-border);
                        box-shadow: var(--shadow-soft);
                        display: flex;
                        flex-direction: column;
                        overflow: hidden;
                        transition: all 0.3s ease;
                    }

                    /* Left Panel: User Data */
                    .user-data-section {
                        width: 340px;
                        padding: 30px;
                        z-index: 10;
                        overflow-y: auto;
                    }
                    
                    .user-avatar-large {
                        width: 80px; height: 80px; 
                        background: linear-gradient(135deg, #0052cc 0%, #003d99 100%);
                        color: white;
                        border-radius: 50%; 
                        display: flex; align-items: center; justify-content: center;
                        font-size: 2rem; font-weight: 700; 
                        margin: 0 auto 24px auto;
                        box-shadow: 0 4px 12px rgba(0, 82, 204, 0.3);
                    }

                    .data-section-title {
                        font-size: 0.8rem; color: #6b778c; font-weight: 800; text-transform: uppercase; letter-spacing: 1px;
                        margin: 20px 0 10px 0; border-bottom: 1px solid rgba(0,0,0,0.1); padding-bottom: 4px;
                    }

                    .data-card {
                        background: rgba(255,255,255,0.6);
                        border: 1px solid rgba(0,0,0,0.05);
                        border-radius: 12px;
                        padding: 12px;
                        margin-bottom: 8px;
                        transition: transform 0.2s;
                    }
                    .data-card:hover { transform: translateY(-2px); background: white; }
                    .data-label { font-size: 0.75rem; color: #6b778c; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px; margin-bottom: 4px; }
                    .data-value { font-size: 1.1rem; color: #172b4d; font-weight: 600; }

                    /* Center Panel: Chat */
                    .chat-section {
                        flex: 1;
                        position: relative;
                    }
                    
                    /* Agency Scope Bar */
                    .agency-scope-bar { 
                        padding: 16px 24px; 
                        background: rgba(255,255,255,0.5); 
                        border-bottom: 1px solid rgba(0,0,0,0.05); 
                        display: flex; align-items: center; gap: 12px; 
                        overflow-x: auto;
                    }
                    .scope-label { font-size: 0.75rem; color: #6b778c; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin-right: 8px; white-space: nowrap; }
                    .scope-item { 
                        display: flex; align-items: center; gap: 8px;
                        padding: 6px 12px; 
                        background: white; 
                        border-radius: 20px; 
                        box-shadow: 0 2px 8px rgba(0,0,0,0.05);
                        font-size: 0.9rem; 
                        font-weight: 600;
                        color: #42526e;
                        transition: transform 0.2s, box-shadow 0.2s; 
                        cursor: help;
                        white-space: nowrap;
                    }
                    .scope-item:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
                    .scope-icon { font-size: 1.2rem; }

                    .messages-area {
                        flex: 1;
                        padding: 24px;
                        overflow-y: auto;
                        display: flex;
                        flex-direction: column;
                        gap: 20px;
                    }
                    
                    .message-bubble {
                        max-width: 80%;
                        padding: 18px 24px;
                        border-radius: 20px;
                        line-height: 1.6;
                        font-size: 1.05rem;
                        position: relative;
                        animation: fadeIn 0.3s ease-out;
                    }
                    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

                    .message-bubble.ai { 
                        background: white; 
                        color: #172b4d; 
                        align-self: flex-start; 
                        border-bottom-left-radius: 4px; 
                        box-shadow: 0 2px 8px rgba(0,0,0,0.05);
                    }
                    .message-bubble.user { 
                        background: #0052cc; 
                        color: white; 
                        align-self: flex-end; 
                        border-bottom-right-radius: 4px; 
                        box-shadow: 0 4px 12px rgba(0, 82, 204, 0.2);
                    }
                    .message-bubble.system { 
                        background: rgba(0,0,0,0.03); 
                        color: #5e6c84; 
                        align-self: center; 
                        text-align: center; 
                        font-size: 0.9rem; 
                        padding: 8px 16px; 
                        border-radius: 100px;
                        border: 1px solid rgba(0,0,0,0.05);
                    }

                    .input-area { 
                        padding: 24px; 
                        background: rgba(255,255,255,0.8); 
                        border-top: 1px solid rgba(0,0,0,0.05); 
                        display: flex; 
                        flex-direction: column;
                        gap: 16px; 
                    }
                    
                    .suggestions-row {
                        display: flex;
                        gap: 10px;
                        overflow-x: auto;
                        padding-bottom: 4px;
                    }
                    .suggestion-chip {
                        background: white;
                        border: 1px solid #dfe1e6;
                        padding: 8px 16px;
                        border-radius: 20px;
                        font-size: 0.85rem;
                        color: #42526e;
                        cursor: pointer;
                        white-space: nowrap;
                        transition: all 0.2s;
                        box-shadow: 0 2px 4px rgba(0,0,0,0.05);
                    }
                    .suggestion-chip:hover {
                        background: #deebff;
                        color: #0052cc;
                        border-color: #0052cc;
                        transform: translateY(-1px);
                    }

                    .input-wrapper { display: flex; gap: 12px; }
                    .input-field { 
                        flex: 1; 
                        padding: 16px; 
                        border: 2px solid transparent; 
                        background: white;
                        border-radius: 16px; 
                        font-size: 1rem; 
                        outline: none; 
                        transition: all 0.2s; 
                        box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);
                    }
                    .input-field:focus { border-color: #0052cc; box-shadow: 0 0 0 4px rgba(0, 82, 204, 0.1); }
                    
                    .send-btn { 
                        padding: 0 32px; 
                        background: #0052cc; 
                        color: white; 
                        border: none; 
                        border-radius: 16px; 
                        cursor: pointer; 
                        font-weight: 700; 
                        font-size: 1rem; 
                        transition: all 0.2s; 
                        box-shadow: 0 4px 12px rgba(0, 82, 204, 0.2);
                    }
                    .send-btn:hover { background: #0065ff; transform: translateY(-2px); }

                    /* Right Panel: Rights */
                    .rights-section {
                        width: 400px;
                        padding: 24px;
                        overflow-y: auto;
                    }

                    .regulation-card { 
                        background: white; 
                        padding: 24px; 
                        border-radius: 20px; 
                        margin-bottom: 20px; 
                        box-shadow: 0 4px 16px rgba(0,0,0,0.05); 
                        border: 1px solid rgba(0,0,0,0.05); 
                        transition: all 0.3s ease; 
                        position: relative;
                        overflow: hidden;
                    }
                    .regulation-card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(0,0,0,0.1); }
                    
                    .reg-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; }
                    .reg-title { font-weight: 800; color: #172b4d; font-size: 1.2rem; line-height: 1.3; }
                    .reg-org { font-size: 0.85rem; color: #6b778c; font-weight: 600; margin-top: 4px; text-transform: uppercase; }
                    .reg-icon { font-size: 2.5rem; opacity: 0.9; }
                    
                    .reg-amount { font-size: 2rem; font-weight: 800; color: #0052cc; margin-bottom: 4px; letter-spacing: -1px; }
                    .reg-freq { font-size: 0.9rem; color: #6b778c; font-weight: 500; margin-bottom: 16px; }
                    .reg-desc { font-size: 1rem; color: #42526e; line-height: 1.6; margin-bottom: 24px; }
                    
                    .apply-btn { 
                        width: 100%; 
                        padding: 14px; 
                        background: #36b37e; 
                        color: white; 
                        border: none; 
                        border-radius: 12px; 
                        font-weight: 700; 
                        cursor: pointer; 
                        font-size: 1rem; 
                        transition: all 0.2s; 
                        box-shadow: 0 4px 12px rgba(54, 179, 126, 0.2);
                    }
                    .apply-btn:hover { background: #00875a; transform: translateY(-2px); }
                    
                    .status-badge { 
                        display: flex; align-items: center; justify-content: center; gap: 8px;
                        width: 100%; padding: 14px; 
                        background: #e3fcef; color: #006644; 
                        text-align: center; border-radius: 12px; 
                        font-weight: 700; border: 1px solid #abf5d1; 
                    }

                    .typing-indicator { text-align: center; color: #6b778c; font-style: italic; margin-top: 10px; font-weight: 500; }
                `}</style>

                {/* Left Panel: User Data */}
                <div className="glass-panel user-data-section">
                    <div className="user-avatar-large">JD</div>
                    <h3 style={{ textAlign: 'center', marginBottom: '30px', fontWeight: '800', color: '#172b4d', fontSize: '1.5rem' }}>Mijn Profiel</h3>

                    {userData ? (
                        <div className="animate-fadeIn">
                            <div className="data-section-title">Persoonlijk</div>
                            <div className="data-card">
                                <div className="data-label">Naam</div>
                                <div className="data-value">{userData.personal.name}</div>
                            </div>
                            <div className="data-card">
                                <div className="data-label">BSN</div>
                                <div className="data-value">{userData.personal.bsn}</div>
                            </div>
                            <div className="data-card">
                                <div className="data-label">Adres</div>
                                <div className="data-value">{userData.personal.address}</div>
                            </div>

                            <div className="data-section-title">Gezin & Relatie</div>
                            <div className="data-card">
                                <div className="data-label">Burgerlijke Staat</div>
                                <div className="data-value">{userData.status.civil}</div>
                            </div>
                            <div className="data-card">
                                <div className="data-label">Kinderen</div>
                                <div className="data-value">{userData.status.children.join(', ')}</div>
                            </div>

                            <div className="data-section-title">Werk & Inkomen</div>
                            <div className="data-card">
                                <div className="data-label">Werkgever</div>
                                <div className="data-value">{userData.work.employer}</div>
                            </div>
                            <div className="data-card">
                                <div className="data-label">Inkomen (Bruto/mnd)</div>
                                <div className="data-value">{userData.work.income}</div>
                            </div>
                            <div className="data-card">
                                <div className="data-label">Arbeidsverleden</div>
                                <div className="data-value">{userData.work.history}</div>
                            </div>

                            <div className="data-section-title">Vermogen & Schulden</div>
                            <div className="data-card">
                                <div className="data-label">Woning</div>
                                <div className="data-value">{userData.assets.housing}</div>
                            </div>
                            <div className="data-card">
                                <div className="data-label">Spaargeld</div>
                                <div className="data-value">{userData.assets.savings}</div>
                            </div>
                            <div className="data-card">
                                <div className="data-label">Schulden</div>
                                <div className="data-value" style={{ color: '#de350b' }}>{userData.assets.debt}</div>
                            </div>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', color: '#6b778c', marginTop: '60px' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: '16px', animation: 'spin 1s linear infinite' }}>↻</div>
                            <div>Gegevens ophalen...</div>
                        </div>
                    )}
                </div>

                {/* Center Panel: Chat */}
                <div className="glass-panel chat-section">
                    {/* Agency Scope Bar */}
                    <div className="agency-scope-bar">
                        <span className="scope-label">Actieve Bronnen:</span>
                        {Object.values(AgencyAgents).map(agent => (
                            <div key={agent.id} className="scope-item" title={agent.name}>
                                <span className="scope-icon">{agent.icon}</span>
                                <span>{agent.name}</span>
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
                            <div className="typing-indicator">... aan het analyseren ...</div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="input-area">
                        <div className="suggestions-row">
                            {suggestions.map((s, i) => (
                                <button key={i} className="suggestion-chip" onClick={() => handleSendMessage(s)} disabled={isProcessing}>
                                    {s}
                                </button>
                            ))}
                        </div>
                        <div className="input-wrapper">
                            <input
                                className="input-field"
                                placeholder="Typ uw bericht..."
                                value={inputValue}
                                onChange={e => setInputValue(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                                disabled={isProcessing}
                            />
                            <button
                                className="send-btn"
                                onClick={() => handleSendMessage()}
                                disabled={isProcessing}
                            >
                                ➤
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Panel: Rights */}
                <div className="glass-panel rights-section">
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#172b4d', marginBottom: '24px', paddingLeft: '8px' }}>Rechten & Plichten</h2>

                    {regulations.length === 0 ? (
                        <div style={{ textAlign: 'center', color: '#6b778c', marginTop: '60px', padding: '0 20px' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '20px', opacity: 0.3 }}>⚖️</div>
                            <p style={{ lineHeight: '1.6' }}>Nog geen impact berekend.<br />Beschrijf uw situatie in de chat om te beginnen.</p>
                        </div>
                    ) : (
                        regulations.map(reg => (
                            <div key={reg.id} className="regulation-card animate-fadeIn">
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
                                        Start Aanvraag
                                    </button>
                                ) : (
                                    <div className="status-badge">✓ In Behandeling</div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </ErrorBoundary>
    );
};

export default GovernmentIntake;
