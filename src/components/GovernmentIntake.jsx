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
    const [selectedIds, setSelectedIds] = useState([]);

    // --- 3. Application Logic ---
    const toggleSelection = (id) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    const handleBulkApply = () => {
        if (selectedIds.length === 0) return;

        const selectedRegs = regulations.filter(r => selectedIds.includes(r.id));
        const names = selectedRegs.map(r => r.title).join(', ');

        setMessages(prev => [...prev, { type: 'user', text: `Start aanvraag voor: ${names}.` }]);

        setTimeout(() => {
            setMessages(prev => [...prev, { type: 'ai', text: `Ik zet de ${selectedIds.length} aanvragen klaar bij de betreffende instanties. Een moment...` }]);

            setTimeout(() => {
                setMessages(prev => [...prev, { type: 'system', text: `🚀 Batch verwerking gestart...` }]);

                setTimeout(() => {
                    setMessages(prev => [...prev, { type: 'system', text: `✅ Alle aanvragen succesvol ingediend.` }]);
                    setRegulations(prev => prev.map(r => selectedIds.includes(r.id) ? { ...r, status: 'Aangevraagd' } : r));
                    setSelectedIds([]); // Reset selection
                }, 1500);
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
                        font-size: 0.7rem; color: #6b778c; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;
                        margin: 16px 0 8px 0; border-bottom: 1px solid rgba(0,0,0,0.1); padding-bottom: 4px;
                    }

                    .data-card {
                        background: rgba(255,255,255,0.6);
                        border: 1px solid rgba(0,0,0,0.05);
                        border-radius: 8px;
                        padding: 8px 12px;
                        margin-bottom: 6px;
                        transition: transform 0.2s;
                    }
                    .data-card:hover { transform: translateY(-1px); background: white; }
                    .data-label { font-size: 0.65rem; color: #6b778c; text-transform: uppercase; font-weight: 600; margin-bottom: 2px; letter-spacing: 0.3px; }
                    .data-value { font-size: 0.85rem; color: #172b4d; font-weight: 500; }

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
                        padding: 12px 16px;
                        border-radius: 16px;
                        line-height: 1.5;
                        font-size: 0.9rem;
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
                        font-size: 0.75rem; 
                        padding: 6px 12px; 
                        border-radius: 100px;
                        border: 1px solid rgba(0,0,0,0.05);
                    }

                    .input-area { 
                        padding: 16px; 
                        background: rgba(255,255,255,0.8); 
                        border-top: 1px solid rgba(0,0,0,0.05); 
                        display: flex; 
                        flex-direction: column;
                        gap: 12px; 
                    }
                    
                    .suggestions-row {
                        display: flex;
                        gap: 8px;
                        overflow-x: auto;
                        padding-bottom: 4px;
                    }
                    .suggestion-chip {
                        background: white;
                        border: 1px solid #dfe1e6;
                        padding: 6px 12px;
                        border-radius: 16px;
                        font-size: 0.75rem;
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

                    .input-wrapper { display: flex; gap: 10px; }
                    .input-field { 
                        flex: 1; 
                        padding: 12px; 
                        border: 2px solid transparent; 
                        background: white;
                        border-radius: 12px; 
                        font-size: 0.9rem; 
                        outline: none; 
                        transition: all 0.2s; 
                        box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);
                    }
                    .input-field:focus { border-color: #0052cc; box-shadow: 0 0 0 4px rgba(0, 82, 204, 0.1); }
                    
                    .send-btn { 
                        padding: 0 24px; 
                        background: #0052cc; 
                        color: white; 
                        border: none; 
                        border-radius: 12px; 
                        cursor: pointer; 
                        font-weight: 700; 
                        font-size: 0.9rem; 
                        transition: all 0.2s; 
                        box-shadow: 0 4px 12px rgba(0, 82, 204, 0.2);
                    }
                    .send-btn:hover { background: #0065ff; transform: translateY(-2px); }

                    /* Right Panel: Rights */
                    .rights-section {
                        width: 400px;
                        padding: 0;
                        overflow: hidden;
                        display: flex;
                        flex-direction: column;
                    }
                    
                    .rights-scroll-area {
                        flex: 1;
                        overflow-y: auto;
                        padding: 20px;
                    }

                    .regulation-card { 
                        background: white; 
                        padding: 16px; 
                        border-radius: 12px; 
                        margin-bottom: 12px; 
                        box-shadow: 0 2px 8px rgba(0,0,0,0.05); 
                        border: 2px solid transparent; 
                        transition: all 0.2s ease; 
                        position: relative;
                        overflow: hidden;
                        cursor: pointer;
                        display: flex;
                        gap: 12px;
                    }
                    .regulation-card:hover { transform: translateY(-2px); box-shadow: 0 8px 16px rgba(0,0,0,0.1); }
                    .regulation-card.selected { border-color: #0052cc; background: #f0f7ff; }
                    
                    .checkbox-wrapper { display: flex; align-items: flex-start; padding-top: 4px; }
                    .custom-checkbox {
                        width: 20px; height: 20px;
                        border: 2px solid #dfe1e6;
                        border-radius: 6px;
                        display: flex; align-items: center; justify-content: center;
                        background: white;
                        color: white;
                        font-size: 0.8rem;
                        font-weight: 800;
                        transition: all 0.2s;
                    }
                    .custom-checkbox.checked { background: #0052cc; border-color: #0052cc; }

                    .reg-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
                    .reg-title { font-weight: 800; color: #172b4d; font-size: 0.9rem; line-height: 1.3; }
                    .reg-org { font-size: 0.65rem; color: #6b778c; font-weight: 600; margin-top: 2px; text-transform: uppercase; }
                    .reg-icon { font-size: 1.5rem; opacity: 0.9; }
                    
                    .reg-amount { font-size: 1.2rem; font-weight: 800; color: #0052cc; margin-bottom: 2px; letter-spacing: -0.5px; }
                    .reg-freq { font-size: 0.7rem; color: #6b778c; font-weight: 500; margin-bottom: 8px; }
                    .reg-desc { font-size: 0.75rem; color: #42526e; line-height: 1.4; margin-bottom: 0; }
                    
                    .bulk-action-bar {
                        padding: 16px;
                        background: white;
                        border-top: 1px solid rgba(0,0,0,0.05);
                        display: flex; justify-content: center;
                        z-index: 10;
                        box-shadow: 0 -4px 12px rgba(0,0,0,0.05);
                    }
                    .bulk-apply-btn {
                        width: 100%;
                        padding: 12px;
                        background: #0052cc;
                        color: white;
                        border: none;
                        border-radius: 12px;
                        font-weight: 700;
                        font-size: 0.9rem;
                        cursor: pointer;
                        box-shadow: 0 4px 12px rgba(0, 82, 204, 0.3);
                        transition: all 0.2s;
                    }
                    .bulk-apply-btn:disabled { background: #dfe1e6; color: #a5adba; cursor: not-allowed; box-shadow: none; }
                    .bulk-apply-btn:not(:disabled):hover { background: #0065ff; transform: translateY(-2px); }

                    .typing-indicator { text-align: center; color: #6b778c; font-style: italic; margin-top: 10px; font-weight: 500; font-size: 0.8rem; }
                `}</style>

                {/* Left Panel: User Data (E-Wallet Style) */}
                <div className="glass-panel user-data-section">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                        <h3 style={{ margin: 0, fontWeight: '800', color: '#172b4d', fontSize: '1.2rem' }}>Mijn ID Wallet</h3>
                        <div style={{ fontSize: '1.5rem' }}>💼</div>
                    </div>

                    {userData ? (
                        <div className="animate-fadeIn wallet-container">
                            <style>{`
                                .wallet-container { display: flex; flex-direction: column; gap: 12px; }
                                .wallet-card {
                                    background: linear-gradient(135deg, #ffffff 0%, #f4f5f7 100%);
                                    border-radius: 12px;
                                    padding: 12px;
                                    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
                                    border: 1px solid rgba(255,255,255,0.8);
                                    position: relative;
                                    overflow: hidden;
                                    transition: transform 0.2s;
                                }
                                .wallet-card:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(0,0,0,0.12); }
                                .wallet-card::before {
                                    content: ''; position: absolute; top: 0; left: 0; width: 4px; height: 100%;
                                    background: #0052cc;
                                }
                                .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
                                .card-title { font-size: 0.65rem; font-weight: 800; text-transform: uppercase; color: #42526e; letter-spacing: 0.5px; }
                                .verified-badge { 
                                    display: flex; align-items: center; gap: 4px; 
                                    font-size: 0.55rem; color: #006644; background: #e3fcef; 
                                    padding: 2px 6px; border-radius: 8px; font-weight: 700;
                                }
                                .card-row { display: flex; justify-content: space-between; margin-bottom: 4px; }
                                .card-label { font-size: 0.6rem; color: #6b778c; }
                                .card-value { font-size: 0.75rem; font-weight: 600; color: #172b4d; text-align: right; }
                                .issuer-tag { font-size: 0.55rem; color: #97a0af; margin-top: 6px; text-align: right; font-style: italic; }
                            `}</style>

                            {/* Personal Identity Card */}
                            <div className="wallet-card">
                                <div className="card-header">
                                    <span className="card-title">Persoonsgegevens</span>
                                    <span className="verified-badge">✓ BRP</span>
                                </div>
                                <div className="card-row">
                                    <span className="card-label">Naam</span>
                                    <span className="card-value">{userData.personal.name}</span>
                                </div>
                                <div className="card-row">
                                    <span className="card-label">BSN</span>
                                    <span className="card-value">{userData.personal.bsn}</span>
                                </div>
                                <div className="card-row">
                                    <span className="card-label">Geboren</span>
                                    <span className="card-value">{userData.personal.dob}</span>
                                </div>
                                <div className="issuer-tag">Bron: Basisregistratie Personen</div>
                            </div>

                            {/* Work & Income Card */}
                            <div className="wallet-card" style={{ borderLeftColor: '#0052cc' }}>
                                <style>{`.wallet-card:nth-child(2)::before { background: #FF9800; }`}</style>
                                <div className="card-header">
                                    <span className="card-title">Werk & Inkomen</span>
                                    <span className="verified-badge" style={{ color: '#B76E00', background: '#FFFAE6' }}>✓ UWV</span>
                                </div>
                                <div className="card-row">
                                    <span className="card-label">Werkgever</span>
                                    <span className="card-value">{userData.work.employer}</span>
                                </div>
                                <div className="card-row">
                                    <span className="card-label">Inkomen</span>
                                    <span className="card-value">{userData.work.income}</span>
                                </div>
                                <div className="card-row">
                                    <span className="card-label">Contract</span>
                                    <span className="card-value">{userData.work.contract}</span>
                                </div>
                                <div className="issuer-tag">Bron: Polisadministratie</div>
                            </div>

                            {/* Assets Card */}
                            <div className="wallet-card">
                                <style>{`.wallet-card:nth-child(3)::before { background: #00B8D9; }`}</style>
                                <div className="card-header">
                                    <span className="card-title">Vermogen</span>
                                    <span className="verified-badge" style={{ color: '#0052CC', background: '#E6FCFF' }}>✓ Belastingdienst</span>
                                </div>
                                <div className="card-row">
                                    <span className="card-label">Woning</span>
                                    <span className="card-value">{userData.assets.housing}</span>
                                </div>
                                <div className="card-row">
                                    <span className="card-label">Spaargeld</span>
                                    <span className="card-value">{userData.assets.savings}</span>
                                </div>
                                <div className="issuer-tag">Bron: VIA 2024</div>
                            </div>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', color: '#6b778c', marginTop: '60px' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: '16px', animation: 'spin 1s linear infinite' }}>↻</div>
                            <div>Wallet laden...</div>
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
                    <div className="rights-scroll-area">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h2 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#172b4d', margin: 0 }}>Rechten & Plichten</h2>
                            {regulations.length > 0 && (
                                <div style={{ fontSize: '0.75rem', color: '#6b778c', fontWeight: '600' }}>
                                    {regulations.filter(r => selectedIds.includes(r.id)).length} geselecteerd
                                </div>
                            )}
                        </div>

                        {regulations.length === 0 ? (
                            <div style={{ textAlign: 'center', color: '#6b778c', marginTop: '60px', padding: '0 20px' }}>
                                <div style={{ fontSize: '2.5rem', marginBottom: '16px', opacity: 0.3 }}>⚖️</div>
                                <p style={{ lineHeight: '1.5', fontSize: '0.85rem' }}>Nog geen impact berekend.<br />Beschrijf uw situatie in de chat.</p>
                            </div>
                        ) : (
                            <div style={{ paddingBottom: '20px' }}>
                                {regulations.map(reg => (
                                    <div
                                        key={reg.id}
                                        className={`regulation-card ${selectedIds.includes(reg.id) ? 'selected' : ''}`}
                                        onClick={() => toggleSelection(reg.id)}
                                    >
                                        <div className="checkbox-wrapper">
                                            <div className={`custom-checkbox ${selectedIds.includes(reg.id) ? 'checked' : ''}`}>
                                                {selectedIds.includes(reg.id) && '✓'}
                                            </div>
                                        </div>
                                        <div style={{ flex: 1 }}>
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

                                            {reg.obligations && (
                                                <div style={{ marginTop: '8px', padding: '8px', background: '#fff0b3', borderRadius: '6px', fontSize: '0.7rem' }}>
                                                    <strong>⚠️ Verplichtingen:</strong>
                                                    <ul style={{ margin: '4px 0 0 0', paddingLeft: '16px' }}>
                                                        {reg.obligations.map((obl, i) => <li key={i}>{obl}</li>)}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Bulk Action Bar */}
                    {regulations.length > 0 && (
                        <div className="bulk-action-bar">
                            <button className="bulk-apply-btn" onClick={handleBulkApply} disabled={selectedIds.length === 0}>
                                {selectedIds.length === 0 ? 'Selecteer regelingen' : `Start ${selectedIds.length} Aanvragen`}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </ErrorBoundary>
    );
};

export default GovernmentIntake;
