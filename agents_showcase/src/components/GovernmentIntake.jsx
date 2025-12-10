import React, { useState, useEffect, useRef } from 'react';
import PersonalDataWallet from './PersonalDataWallet';

const GovernmentIntake = ({ onSwitchToDashboard }) => {
    const [messages, setMessages] = useState([
        { type: 'ai', text: "Welkom. Ik ben uw persoonlijke overheidsagent (UWV, Belastingdienst, Gemeente)." },
        { type: 'ai', text: "Om u zo goed mogelijk te helpen, heb ik toegang nodig tot uw gegevens. Log in met DigiD om deze veilig op te halen uit de basisregistraties." }
    ]);
    const [sharedData, setSharedData] = useState({});
    const [isWalletOpen, setIsWalletOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isWaitingForShareAgreement, setIsWaitingForShareAgreement] = useState(false);
    const [hasSharedData, setHasSharedData] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleLogin = () => {
        setMessages(prev => [...prev, { type: 'user', text: "🔐 Inloggen met DigiD..." }]);

        setTimeout(() => {
            setIsLoggedIn(true);
            setMessages(prev => [...prev, {
                type: 'ai',
                text: "✅ Inloggen geslaagd. Welkom, S. de Vries.\n\nOm u te kunnen helpen, moet ik uw gegevens ophalen uit de basisregistraties (BRP, UWV, DUO). Geeft u hiervoor toestemming?"
            }]);
            setIsWaitingForShareAgreement(true);
        }, 2000);
    };

    const handleAgreeToShare = () => {
        setMessages(prev => [...prev, { type: 'user', text: "✅ Akkoord, haal mijn gegevens maar op." }]);
        setIsWaitingForShareAgreement(false);
        setTimeout(() => {
            handleWalletShare('all', {});
        }, 1500);
    };

    const handleWalletShare = (id, data) => {
        // 1. User Action Log
        if (id === 'all') {
            // User action already logged by handleAgreeToShare
        } else {
            setMessages(prev => [...prev, { type: 'user', text: `🪪 Ik deel mijn ${id === 'identity' ? 'Identiteitsgegevens' : id === 'work' ? 'Arbeidsverleden' : 'Diploma\'s'}.` }]);
        }

        // Optional: Close wallet after share to focus back on chat? 
        // setIsWalletOpen(false); // Let's keep it open so they can share multiple things if they want, user can close it.

        // 2. Agent Response (Simulated Delay)
        setTimeout(() => {
            if (id === 'all') {
                setMessages(prev => [...prev, {
                    type: 'ai',
                    text: "Ik heb de volgende gegevens veilig opgehaald uit de basisregistraties:",
                    card: {
                        type: 'data-summary',
                        title: 'Persoonlijk Dossier',
                        status: 'Geverifieerd ✅',
                        details: "👤 **Identiteit (BRP)**\nS. de Vries (BSN: 123456789)\n\n💼 **Werk (UWV)**\n15 jaar arbeidsverleden\nLaatste: Projectmanager\n\n🎓 **Opleiding (DUO)**\nHBO Bedrijfskunde (2008)"
                    }
                }]);

                setTimeout(() => {
                    setMessages(prev => [...prev, { type: 'ai', text: "Waarmee kan ik u helpen?" }]);
                }, 2000);

                setSharedData({ identity: true, work: true, education: true });
                setHasSharedData(true);
                setIsWalletOpen(false);
                return;
            }

            let response = "";
            if (id === 'identity') {
                response = `Dank u, ${data.naam}. Ik heb uw identiteit geverifieerd via DigiD (BSN: ${data.bsn}).`;
            } else if (id === 'work') {
                response = `Ontvangen. Ik zie ${data.jaren} ervaring als ${data.functie} bij ${data.werkgever}. Dit is geverifieerd bij de Belastingdienst.`;
            } else if (id === 'education') {
                response = `Duidelijk. Uw diploma ${data.niveau} ${data.richting} (${data.jaar}) is toegevoegd aan het dossier.`;
            }

            setMessages(prev => [...prev, { type: 'ai', text: response }]);
            setSharedData(prev => {
                const newState = { ...prev, [id]: true };
                // Check if all needed data is shared (simple check: if work is there, or if we have enough)
                // For this demo, let's say if 'work' is shared, we are good to go, or if we have multiple.
                // Let's stick to the previous logic but using the new state
                if (id === 'work' || (newState.identity && newState.work) || (newState.work && newState.education)) {
                    setTimeout(() => {
                        analyzeWWRight();
                    }, 3000);
                }
                return newState;
            });
        }, 2500);
    };

    const analyzeWWRight = () => {
        // 3. ANALYSIS WW
        setMessages(prev => [...prev, {
            type: 'ai',
            text: "Op basis van uw arbeidsverleden (15 jaar) en uw laatste loon, heeft u inderdaad recht op een WW-uitkering.\n\n**Uw Situatie:**\n🗓️ **Duur:** 15 maanden\n💰 **Bedrag:** ~€ 1.800 netto p/m (eerste 2 mnd)\n\nWilt u dat ik de aanvraag nu voor u indien?"
        }]);
    };

    const submitWW = () => {
        setMessages(prev => [...prev, {
            type: 'ai',
            text: "In orde. Ik maak de aanvraag definitief en verstuur deze naar de afdeling Uitkeren.",
            card: {
                type: 'success',
                title: 'WW-uitkering',
                status: 'Aangevraagd ✅',
                details: 'Beslissing binnen 4 weken.'
            }
        }]);

        // 4. PROACTIVE OFFER PROPOSAL
        setTimeout(() => {
            setMessages(prev => [...prev, {
                type: 'ai',
                text: "💡 **Proactieve Tip:**\n\nOmdat uw inkomen verandert, heeft u mogelijk recht op toeslagen. Zal ik direct een proefberekening voor u maken?"
            }]);
        }, 4000);
    };

    const analyzeToeslagen = () => {
        setMessages(prev => [...prev, {
            type: 'ai',
            text: "Ik heb uw nieuwe inkomen getoetst bij de Belastingdienst.\n\n**Resultaat:**\nU heeft recht op **€ 123,- Zorgtoeslag** per maand.\n\nWilt u dat ik dit direct voor u aanvraag?"
        }]);
    };

    const submitToeslagen = () => {
        setMessages(prev => [...prev, {
            type: 'ai',
            text: "Geregeld! De aanvraag is verstuurd.",
            card: {
                type: 'success',
                title: 'Zorgtoeslag',
                status: 'Aangevraagd ✅',
                details: '€ 123,- per maand. Eerste betaling: 20 dec.'
            }
        }]);

        // 5. EXTRA PROACTIVE STEP: Job Coaching
        setTimeout(() => {
            setMessages(prev => [...prev, {
                type: 'ai',
                text: "Ik kijk graag nog een stap verder. 🔭\n\nOm u snel weer aan het werk te helpen, kan ik een **Persoonlijk Jobcoach Traject** voor u klaarzetten. Dit verhoogt uw kans op werk met 40%.\n\nZal ik dit voor u regelen?"
            }]);
        }, 4500);
    };

    const [input, setInput] = useState('');

    const handleSend = (textOverride) => {
        const text = textOverride || input;
        if (!text.trim()) return;

        setMessages(prev => [...prev, { type: 'user', text }]);
        setInput('');

        // Check context for Proactive Flows
        const lastAiMessage = messages.filter(m => m.type === 'ai').slice(-1)[0];
        const lowerText = text.toLowerCase();
        const isAffirmative = ['ja', 'graag', 'ok', 'zeker', 'yes', 'doe maar', 'akkoord'].some(w => lowerText.includes(w));

        // 1. WW Aanvraag Trigger (from chip or text)
        if (hasSharedData && (lowerText.includes("ww") || lowerText.includes("uitkering") || lowerText.includes("aanvraag ww"))) {
            setTimeout(() => {
                analyzeWWRight();
            }, 2000);
            return;
        }

        // 2. Handle Confirmations
        if (isAffirmative && lastAiMessage) {
            if (lastAiMessage.text.includes("aanvraag nu voor u indien")) {
                setTimeout(submitWW, 2000);
                return;
            }
            if (lastAiMessage.text.includes("proefberekening")) {
                setTimeout(analyzeToeslagen, 2000);
                return;
            }
            if (lastAiMessage.text.includes("direct voor u aanvraag")) {
                setTimeout(submitToeslagen, 2000);
                return;
            }
            if (lastAiMessage.text.includes("Startperiode")) {
                setTimeout(() => {
                    setMessages(prev => [...prev, { type: 'ai', text: "Ik heb de aanvraag voor de Startperiode klaargezet. U ontvangt zo een bevestiging per mail." }]);
                }, 2000);
                return;
            }
            if (lastAiMessage.text.includes("Jobcoach")) {
                setTimeout(() => {
                    setMessages(prev => [...prev, {
                        type: 'ai',
                        text: "Uitstekend! Ik heb uw profiel gedeeld met het Werkbedrijf. Een jobcoach neemt binnen 2 werkdagen contact op.\n\nIk blijf uw situatie monitoren. Succes! 🍀"
                    }]);
                }, 2000);
                return;
            }
        }

        // 3. Toeslagen Flow (Manual Trigger)
        if (lowerText.includes("toeslagen")) {
            setTimeout(() => {
                setMessages(prev => [...prev, { type: 'ai', text: "Zal ik controleren of u recht heeft op toeslagen?" }]);
            }, 2000);
            return;
        }

        // 3. Status aanvraag
        if (lowerText.includes("status aanvraag")) {
            setTimeout(() => {
                setMessages(prev => [...prev, { type: 'ai', text: "U heeft nog geen aanvraag ingediend. Wilt u een WW-uitkering aanvragen?" }]);
            }, 2000);
            return;
        }

        // 4. Hulp bij solliciteren
        if (lowerText.includes("hulp bij solliciteren")) {
            setTimeout(() => {
                setMessages(prev => [...prev, { type: 'ai', text: "Zeker! Ik kan u helpen met het vinden van passende vacatures en het opstellen van een sterk CV. Wat wilt u als eerste aanpakken?" }]);
            }, 2000);
            return;
        }

        // 5. COMPLEX: Parttime Impact
        if (lowerText.includes("parttime") || lowerText.includes("impact")) {
            setTimeout(() => {
                setMessages(prev => [...prev, {
                    type: 'ai',
                    text: "Ik heb een integrale berekening gemaakt van uw situatie (UWV + Belastingdienst):\n\n**Situatie: Parttime werken (20u)**\n• Uw WW-uitkering daalt, maar uw totale inkomen stijgt.\n• Uw recht op Zorgtoeslag blijft behouden.\n• U bouwt weer nieuw arbeidsverleden op.\n\nZie hieronder de financiële impact:",
                    card: {
                        type: 'info',
                        title: 'Financiële Impact Analyse',
                        status: 'Netto + € 350,- p/m 📈',
                        details: 'WW: € 800 | Loon: € 1100 | Toeslagen: € 123'
                    }
                }]);
            }, 3000);
            return;
        }

        // 6. COMPLEX: Eigen Bedrijf
        if (lowerText.includes("bedrijf") || lowerText.includes("starten")) {
            setTimeout(() => {
                setMessages(prev => [...prev, {
                    type: 'ai',
                    text: "Een gedurfde stap! Als overheid denken we graag mee.\n\n**Integrale Starterscheck:**\n1. **UWV**: U kunt gebruikmaken van de 'Startperiode' (26 weken behoud van uitkering minus 29%).\n2. **KVK**: Ik kan uw inschrijving direct voorbereiden.\n3. **Belastingdienst**: U krijgt recht op zelfstandigenaftrek.\n\nZal ik de 'Startperiode' voor u aanvragen?",
                    card: {
                        type: 'info',
                        title: 'Startersregeling',
                        status: 'Beschikbaar ✅',
                        details: '26 weken ondernemen met WW-behoud.'
                    }
                }]);
            }, 3000);
            return;
        }

        // Simple fallback response for chat
        setTimeout(() => {
            setMessages(prev => [...prev, { type: 'ai', text: "Ik begrijp het. Ik ben uw persoonlijke assistent en blijf dit dossier voor u monitoren. Heeft u nog andere vragen?" }]);
        }, 2000);
    };

    const formatMessage = (text) => {
        return text.split(/(\*\*.*?\*\*)/g).map((part, index) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={index}>{part.slice(2, -2)}</strong>;
            }
            return part;
        });
    };

    return (
        <div className="intake-container">
            {/* Collapsible Wallet Sidebar */}
            <div className={`wallet-sidebar ${isWalletOpen ? 'open' : ''}`}>
                <div className="sidebar-header-controls">
                    <h3>Mijn Kluis</h3>
                    <button className="close-btn" onClick={() => setIsWalletOpen(false)}>×</button>
                </div>
                <PersonalDataWallet onShare={handleWalletShare} />
            </div>

            {/* Main Chat Area */}
            <div className="chat-section">
                <div className="chat-header">
                    <div className="header-left">
                        <div className="agent-avatar">🤖</div>
                        <div className="agent-info">
                            <h3>Persoonlijke Overheidsagent</h3>
                            <span className="status-badge">Online & Beveiligd</span>
                        </div>
                    </div>

                    <div className="header-actions">
                        <button
                            className={`btn-wallet ${isWalletOpen ? 'active' : ''}`}
                            onClick={() => setIsWalletOpen(!isWalletOpen)}
                        >
                            📂 Mijn Gegevens
                        </button>
                        <button className="btn-dashboard" onClick={onSwitchToDashboard}>
                            Naar Dashboard →
                        </button>
                    </div>
                </div>

                <div className="messages-area">
                    {messages.map((m, i) => (
                        <div key={i} className={`message ${m.type} animate-pop-in`}>
                            {m.type === 'ai' && <div className="msg-avatar">🤖</div>}
                            <div className="msg-content-wrapper">
                                <div className="msg-bubble" style={{ whiteSpace: 'pre-wrap' }}>
                                    {formatMessage(m.text)}
                                </div>
                                {m.card && (
                                    <div className="action-card">
                                        <div className="card-icon">
                                            {m.card.type === 'success' ? '✅' : '📊'}
                                        </div>
                                        <div className="card-info">
                                            <h4>{m.card.title}</h4>
                                            <span className="card-status">{m.card.status}</span>
                                            <p>{formatMessage(m.card.details)}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {/* Login Prompt */}
                    {!isLoggedIn && messages.length <= 2 && (
                        <div className="login-prompt animate-pop-in">
                            <button className="btn-digid" onClick={handleLogin}>
                                <span className="digid-icon">🆔</span>
                                Inloggen met DigiD
                            </button>
                            <p className="login-subtext">Veilig inloggen met de DigiD app</p>
                        </div>
                    )}

                    {/* Share Agreement Prompt */}
                    {isWaitingForShareAgreement && (
                        <div className="login-prompt animate-pop-in">
                            <button className="btn-agree" onClick={handleAgreeToShare}>
                                ✅ Akkoord, gegevens ophalen
                            </button>
                        </div>
                    )}

                    {/* Suggested Questions (Only after data is shared) */}
                    {hasSharedData && (
                        <div className="suggested-questions animate-pop-in">
                            <p className="suggestion-label">Stel een complexe vraag:</p>
                            <div className="chips-row">
                                <button onClick={() => handleSend("Wat gebeurt er met mijn WW en toeslagen als ik parttime ga werken?")}>📉 Impact parttime werken?</button>
                                <button onClick={() => handleSend("Ik wil een eigen bedrijf starten met behoud van WW. Kan dat?")}>🚀 Eigen bedrijf starten?</button>
                                <button onClick={() => handleSend("Heb ik recht op een WW-uitkering?")}>💶 Recht op WW checken</button>
                            </div>
                        </div>
                    )}

                    <div ref={bottomRef} />
                </div>

                <div className="input-area">
                    <div className="input-wrapper">
                        <input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSend()}
                            placeholder="Typ een bericht..."
                        />
                        <button onClick={() => handleSend()}>→</button>
                    </div>
                </div>
            </div>

            <style>{`
                .intake-container {
                    display: flex;
                    height: 100vh;
                    background: #f0f2f5;
                    position: relative;
                    overflow: hidden;
                }

                /* Sidebar Styles */
                .wallet-sidebar {
                    position: absolute;
                    top: 0;
                    left: 0;
                    bottom: 0;
                    width: 400px;
                    background: #1a1a1a;
                    transform: translateX(-100%);
                    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    z-index: 20;
                    box-shadow: 4px 0 20px rgba(0,0,0,0.2);
                    display: flex;
                    flex-direction: column;
                }

                .wallet-sidebar.open {
                    transform: translateX(0);
                }

                .sidebar-header-controls {
                    padding: 16px 24px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-bottom: 1px solid #333;
                    color: white;
                }

                .close-btn {
                    background: none;
                    border: none;
                    color: #999;
                    font-size: 24px;
                    cursor: pointer;
                }
                .close-btn:hover { color: white; }

                /* Chat Section Styles */
                .chat-section {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    background: #fff;
                    width: 100%;
                }

                .chat-header {
                    padding: 20px 32px;
                    border-bottom: 1px solid #eee;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    background: white;
                    z-index: 10;
                }

                .header-left {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }

                .header-actions {
                    display: flex;
                    gap: 12px;
                }

                .btn-wallet {
                    padding: 10px 20px;
                    background: white;
                    border: 1px solid #ddd;
                    border-radius: 20px;
                    cursor: pointer;
                    font-weight: 600;
                    color: #333;
                    transition: all 0.2s;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .btn-wallet:hover {
                    background: #f8fafc;
                    border-color: #cbd5e1;
                }

                .btn-wallet.active {
                    background: #e0f2fe;
                    border-color: #3b82f6;
                    color: #0284c7;
                }

                .agent-avatar {
                    width: 48px;
                    height: 48px;
                    background: var(--uwv-blue);
                    color: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.5rem;
                }

                .agent-info h3 {
                    margin: 0;
                    font-size: 1.1rem;
                    color: var(--text-primary);
                }

                .status-badge {
                    font-size: 0.8rem;
                    color: #22c55e;
                    font-weight: 600;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }
                .status-badge::before {
                    content: '';
                    display: block;
                    width: 8px;
                    height: 8px;
                    background: #22c55e;
                    border-radius: 50%;
                }

                .btn-dashboard {
                    padding: 10px 20px;
                    background: #1e293b;
                    color: white;
                    border: none;
                    border-radius: 20px;
                    cursor: pointer;
                    font-weight: 600;
                }

                .messages-area {
                    flex: 1;
                    padding: 40px;
                    overflow-y: auto;
                    display: flex;
                    flex-direction: column;
                    gap: 24px;
                    background-image: radial-gradient(#e5e7eb 1px, transparent 1px);
                    background-size: 20px 20px;
                    max-width: 1000px;
                    margin: 0 auto;
                    width: 100%;
                }

                .message {
                    display: flex;
                    gap: 12px;
                    max-width: 80%;
                }

                .message.ai {
                    align-self: flex-start;
                }

                .message.user {
                    align-self: flex-end;
                    flex-direction: row-reverse;
                }

                .msg-avatar {
                    width: 32px;
                    height: 32px;
                    background: var(--uwv-blue);
                    color: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1rem;
                    flex-shrink: 0;
                }

                .msg-bubble {
                    padding: 16px 24px;
                    border-radius: 16px;
                    font-size: 1rem;
                    line-height: 1.6;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
                    white-space: pre-wrap;
                }

                .msg-bubble strong {
                    font-weight: 700;
                    color: #111827;
                }

                .message.ai .msg-bubble {
                    background: white;
                    color: #1f2937;
                    border-top-left-radius: 4px;
                }

                .message.user .msg-bubble {
                    background: var(--uwv-blue);
                    color: white;
                    border-top-right-radius: 4px;
                }

                @keyframes popIn {
                    from { opacity: 0; transform: scale(0.9); }
                    to { opacity: 1; transform: scale(1); }
                }
                .animate-pop-in {
                    animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                }

                .input-area {
                    padding: 20px;
                    background: white;
                    border-top: 1px solid #eee;
                }

                .input-wrapper {
                    display: flex;
                    gap: 12px;
                    max-width: 1000px;
                    margin: 0 auto;
                }

                .input-wrapper input {
                    flex: 1;
                    padding: 12px 16px;
                    border: 1px solid #ddd;
                    border-radius: 12px;
                    font-size: 1rem;
                    outline: none;
                    transition: border-color 0.2s;
                }

                .input-wrapper input:focus {
                    border-color: var(--uwv-blue);
                }

                .input-wrapper button {
                    background: var(--uwv-blue);
                    color: white;
                    border: none;
                    width: 48px;
                    border-radius: 12px;
                    cursor: pointer;
                    font-size: 1.2rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .msg-content-wrapper {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    max-width: 100%;
                }

                .action-card {
                    background: white;
                    border: 1px solid #e5e7eb;
                    border-left: 4px solid #22c55e;
                    border-radius: 12px;
                    padding: 16px;
                    display: flex;
                    gap: 16px;
                    align-items: center;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                    margin-top: 4px;
                    animation: popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                }

                .card-icon {
                    font-size: 1.5rem;
                    background: #dcfce7;
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .card-info h4 {
                    margin: 0 0 4px 0;
                    font-size: 1rem;
                    color: #1f2937;
                }

                .card-status {
                    display: inline-block;
                    font-size: 0.8rem;
                    font-weight: 600;
                    color: #15803d;
                    background: #dcfce7;
                    padding: 2px 8px;
                    border-radius: 12px;
                    margin-bottom: 4px;
                }

                .card-info p {
                    margin: 0;
                    font-size: 0.9rem;
                    color: #6b7280;
                    white-space: pre-wrap;
                    line-height: 1.4;
                }

                .suggested-questions {
                    margin-top: 20px;
                    padding: 0 20px;
                }

                .suggestion-label {
                    font-size: 0.85rem;
                    color: #6b7280;
                    margin-bottom: 12px;
                    font-weight: 500;
                }

                .chips-row {
                    display: flex;
                    gap: 10px;
                    flex-wrap: wrap;
                }

                .chips-row button {
                    background: white;
                    border: 1px solid #e5e7eb;
                    padding: 8px 16px;
                    border-radius: 20px;
                    font-size: 0.9rem;
                    color: #374151;
                    cursor: pointer;
                    transition: all 0.2s;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
                }

                .chips-row button:hover {
                    background: #f3f4f6;
                    border-color: #d1d5db;
                    transform: translateY(-1px);
                }

                .login-prompt {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    margin: 24px 0;
                    gap: 12px;
                }

                .btn-digid {
                    background: #ff6b00; /* DigiD Orange-ish */
                    color: white;
                    border: none;
                    padding: 14px 32px;
                    border-radius: 8px;
                    font-size: 1.1rem;
                    font-weight: 600;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    box-shadow: 0 4px 12px rgba(255, 107, 0, 0.3);
                    transition: all 0.2s;
                }

                .btn-digid:hover {
                    background: #e65c00;
                    transform: translateY(-2px);
                    box-shadow: 0 6px 16px rgba(255, 107, 0, 0.4);
                }

                .btn-agree {
                    background: #22c55e;
                    color: white;
                    border: none;
                    padding: 14px 32px;
                    border-radius: 8px;
                    font-size: 1.1rem;
                    font-weight: 600;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    box-shadow: 0 4px 12px rgba(34, 197, 94, 0.3);
                    transition: all 0.2s;
                }

                .btn-agree:hover {
                    background: #16a34a;
                    transform: translateY(-2px);
                    box-shadow: 0 6px 16px rgba(34, 197, 94, 0.4);
                }

                .digid-icon {
                    font-size: 1.4rem;
                }

                .login-subtext {
                    font-size: 0.85rem;
                    color: #9ca3af;
                    margin: 0;
                }
            `}</style>
        </div>
    );
};

export default GovernmentIntake;
