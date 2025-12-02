import React, { useState, useEffect, useRef } from 'react';
import { AgencyAgents } from './AgencyAgents';

// --- Visualizer Components ---

const AgentNode = ({ agent, status, logs }) => (
    <div className={`agent-node ${status}`}>
        <div className="agent-header">
            <div className="agent-icon">{agent.name[0]}</div>
            <div className="agent-meta">
                <span className="agent-name">{agent.name}</span>
                <span className="agent-role">{agent.role}</span>
            </div>
            <div className={`status-indicator ${status}`} />
        </div>
        <div className="agent-logs">
            {logs.map((log, i) => (
                <div key={i} className="log-line">
                    <span className="log-time">{log.time}</span>
                    <span className="log-text">{log.text}</span>
                </div>
            ))}
            {status === 'active' && <div className="log-line typing">Thinking...</div>}
        </div>
    </div>
);

// --- Main Component ---

const GovernmentIntake = ({ onSwitchToDashboard }) => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [agentStates, setAgentStates] = useState({
        orchestrator: { status: 'idle', logs: [] },
        uwv: { status: 'idle', logs: [] },
        belastingdienst: { status: 'idle', logs: [] },
        gemeente: { status: 'idle', logs: [] },
        svb: { status: 'idle', logs: [] }
    });
    const [results, setResults] = useState([]);
    const [showEngine, setShowEngine] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const addLog = (agentKey, text) => {
        const time = new Date().toLocaleTimeString('nl-NL', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setAgentStates(prev => ({
            ...prev,
            [agentKey]: {
                ...prev[agentKey],
                status: 'active',
                logs: [...prev[agentKey].logs, { time, text }]
            }
        }));
    };

    const setStatus = (agentKey, status) => {
        setAgentStates(prev => ({
            ...prev,
            [agentKey]: { ...prev[agentKey], status }
        }));
    };

    const handleSend = async (textOverride) => {
        const text = textOverride || input;
        if (!text.trim()) return;

        setInput('');
        setMessages(prev => [...prev, { type: 'user', text }]);
        setResults([]); // Clear previous results

        // Reset all agent states to idle and clear logs for a new interaction
        setAgentStates({
            orchestrator: { status: 'idle', logs: [] },
            uwv: { status: 'idle', logs: [] },
            belastingdienst: { status: 'idle', logs: [] },
            gemeente: { status: 'idle', logs: [] },
            svb: { status: 'idle', logs: [] }
        });

        // 1. Orchestrator Analysis
        addLog('orchestrator', `Ontvangen bericht: "${text}"`);
        setStatus('orchestrator', 'active');

        await new Promise(r => setTimeout(r, 800));

        const orchestration = await AgencyAgents.orchestrator.analyze(text);
        orchestration.steps.forEach(step => addLog('orchestrator', step));

        await new Promise(r => setTimeout(r, 500));
        setStatus('orchestrator', 'success');

        // 2. Trigger Sub-Agents
        const activeAgents = orchestration.triggers;
        const newResults = [];

        const agentPromises = activeAgents.map(async (agentKey) => {
            addLog(agentKey, "Geactiveerd door Orchestrator");
            setStatus(agentKey, 'active');

            await new Promise(r => setTimeout(r, 1000 + Math.random() * 1000)); // Random delay

            addLog(agentKey, "Analyseren van wet- en regelgeving...");
            const agentResults = await AgencyAgents[agentKey].analyze(text);

            if (agentResults.length > 0) {
                addLog(agentKey, `Gevonden: ${agentResults.length} regelingen`);
                newResults.push(...agentResults.map(r => ({ ...r, source: AgencyAgents[agentKey].name, agentKey })));
                setStatus(agentKey, 'success');
            } else {
                addLog(agentKey, "Geen relevante regelingen gevonden");
                setStatus(agentKey, 'idle');
            }
        });

        await Promise.all(agentPromises);

        // 3. Present Results
        if (newResults.length > 0) {
            setResults(newResults);
            setMessages(prev => [...prev, { type: 'ai', text: `Ik heb ${newResults.length} zaken voor u gevonden die relevant zijn.` }]);
        } else {
            setMessages(prev => [...prev, { type: 'ai', text: "Ik heb geen directe regelingen gevonden voor deze situatie." }]);
        }
    };

    const handleAction = async (result) => {
        // 1. User Intent
        setMessages(prev => [...prev, { type: 'user', text: `Ik wil graag ${result.title} regelen.` }]);

        // 2. Visualizer Feedback
        const { agentKey } = result;
        setStatus(agentKey, 'active');
        addLog(agentKey, `Start aanvraagproces: ${result.title}`);

        await new Promise(r => setTimeout(r, 1000));

        addLog(agentKey, "Gegevens verifiëren...");
        await new Promise(r => setTimeout(r, 800));

        addLog(agentKey, "Aanvraag succesvol ingediend");
        setStatus(agentKey, 'success');

        // 3. Chat Response
        setMessages(prev => [...prev, { type: 'ai', text: `Geregeld! Ik heb de aanvraag voor ${result.title} direct voor u in orde gemaakt bij het ${result.source}. U ontvangt binnen enkele minuten een bevestiging.` }]);
    };

    return (
        <div className={`split-screen ${showEngine ? 'engine-visible' : ''}`}>
            {/* LEFT: Citizen View */}
            <div className="citizen-view">
                <div className="header">
                    <div className="logo">🇳🇱</div>
                    <h1>Mijn Overheid</h1>
                    <div className="header-controls">
                        <button className="toggle-engine" onClick={() => setShowEngine(!showEngine)}>
                            {showEngine ? 'Hide Engine' : 'Show Engine'}
                        </button>
                        <button className="switch-dashboard" onClick={onSwitchToDashboard}>
                            Naar Case Board →
                        </button>
                    </div>
                </div>

                <div className="chat-area">
                    <div className="msg ai">Goedemiddag. Vertel mij wat er speelt, dan zoek ik uit wat u moet regelen.</div>
                    {messages.map((m, i) => (
                        <div key={i} className={`msg ${m.type}`}>{m.text}</div>
                    ))}

                    {results.length > 0 && (
                        <div className="results-grid animate-slide-up">
                            {results.map((r, i) => (
                                <div key={i} className="result-card">
                                    <div className="card-badge">{r.source}</div>
                                    <h3>{r.title}</h3>
                                    <p>{r.description}</p>
                                    <div className="card-amount">{r.amount}</div>
                                    <button onClick={() => handleAction(r)}>Direct regelen</button>
                                </div>
                            ))}
                        </div>
                    )}
                    <div ref={bottomRef} />
                </div>

                <div className="input-area">
                    <div className="suggestions">
                        <span className="label">Probeer een scenario:</span>
                        {["Ik ben ZZP'er en zwanger", "Ontslagen en schulden", "Pensioen en weinig geld"].map(t => (
                            <button key={t} onClick={() => handleSend(t)}>{t}</button>
                        ))}
                    </div>
                    <div className="input-wrapper">
                        <input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSend()}
                            placeholder="Typ uw situatie..."
                        />
                        <button onClick={() => handleSend()}>→</button>
                    </div>
                </div>
            </div>

            {/* RIGHT: Agent Visualizer */}
            {showEngine && (
                <div className="engine-view animate-slide-in-right">
                    <div className="engine-header">
                        <h2>Agent Orchestrator</h2>
                        <div className="live-badge">LIVE</div>
                    </div>
                    <div className="agents-grid">
                        <AgentNode agent={AgencyAgents.orchestrator} status={agentStates.orchestrator.status} logs={agentStates.orchestrator.logs} />
                        <div className="sub-agents">
                            <AgentNode agent={AgencyAgents.uwv} status={agentStates.uwv.status} logs={agentStates.uwv.logs} />
                            <AgentNode agent={AgencyAgents.belastingdienst} status={agentStates.belastingdienst.status} logs={agentStates.belastingdienst.logs} />
                            <AgentNode agent={AgencyAgents.gemeente} status={agentStates.gemeente.status} logs={agentStates.gemeente.logs} />
                            <AgentNode agent={AgencyAgents.svb} status={agentStates.svb.status} logs={agentStates.svb.logs} />
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .split-screen { display: grid; grid-template-columns: 1fr; height: 100vh; font-family: 'Inter', sans-serif; overflow: hidden; transition: all 0.3s ease; }
                .split-screen.engine-visible { grid-template-columns: 1fr 450px; }

                /* Citizen View */
                .citizen-view { background: #f8fafc; display: flex; flex-direction: column; border-right: 1px solid #e2e8f0; }
                .header { padding: 20px; background: white; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; gap: 12px; justify-content: space-between; }
                .logo { font-size: 24px; }
                .header h1 { font-size: 18px; font-weight: 700; color: #0f172a; margin: 0; flex: 1; }
                .header-controls { display: flex; gap: 10px; }
                .toggle-engine, .switch-dashboard { background: #f1f5f9; border: 1px solid #e2e8f0; padding: 6px 12px; border-radius: 8px; font-size: 12px; cursor: pointer; color: #64748b; font-weight: 600; }
                .toggle-engine:hover, .switch-dashboard:hover { background: #e2e8f0; color: #0f172a; }
                .switch-dashboard { background: #0f172a; color: white; border: none; }
                .switch-dashboard:hover { background: #1e293b; color: white; }

                .chat-area { flex: 1; padding: 20px; overflow-y: auto; display: flex; flex-direction: column; gap: 16px; max-width: 900px; margin: 0 auto; width: 100%; }
                .msg { max-width: 80%; padding: 16px 20px; border-radius: 16px; font-size: 15px; line-height: 1.5; }
                .msg.ai { background: white; border: 1px solid #e2e8f0; align-self: flex-start; border-bottom-left-radius: 4px; color: #334155; }
                .msg.user { background: #0f172a; color: white; align-self: flex-end; border-bottom-right-radius: 4px; }

                .results-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; margin-top: 16px; }
                .result-card { background: white; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
                .card-badge { display: inline-block; background: #e0f2fe; color: #0369a1; font-size: 11px; font-weight: 700; padding: 4px 8px; border-radius: 12px; margin-bottom: 12px; }
                .result-card h3 { margin: 0 0 8px 0; font-size: 16px; color: #0f172a; }
                .result-card p { font-size: 13px; color: #64748b; margin-bottom: 16px; line-height: 1.4; }
                .card-amount { font-size: 18px; font-weight: 700; color: #0f172a; margin-bottom: 16px; }
                .result-card button { width: 100%; background: #0f172a; color: white; border: none; padding: 10px; border-radius: 8px; font-weight: 600; cursor: pointer; }

                .input-area { padding: 20px; background: white; border-top: 1px solid #e2e8f0; display: flex; flex-direction: column; align-items: center; }
                .suggestions { display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; justify-content: center; }
                .suggestions .label { font-size: 12px; color: #94a3b8; margin-right: 8px; display: flex; align-items: center; }
                .suggestions button { background: #f1f5f9; border: none; padding: 8px 16px; border-radius: 20px; font-size: 13px; color: #475569; cursor: pointer; transition: all 0.2s; }
                .suggestions button:hover { background: #e2e8f0; color: #0f172a; }
                .input-wrapper { display: flex; gap: 12px; max-width: 900px; width: 100%; }
                .input-wrapper input { flex: 1; padding: 12px 16px; border: 1px solid #e2e8f0; border-radius: 12px; font-size: 15px; outline: none; }
                .input-wrapper button { background: #0f172a; color: white; border: none; width: 48px; border-radius: 12px; cursor: pointer; font-size: 20px; }

                /* Engine View */
                .engine-view { background: #1e293b; color: white; display: flex; flex-direction: column; border-left: 1px solid #334155; height: 100%; }
                .engine-header { padding: 20px; border-bottom: 1px solid #334155; display: flex; justify-content: space-between; align-items: center; }
                .engine-header h2 { font-size: 14px; font-weight: 600; margin: 0; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; }
                .live-badge { background: #ef4444; color: white; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px; animation: pulse 2s infinite; }

                .agents-grid { flex: 1; padding: 20px; overflow-y: auto; display: flex; flex-direction: column; gap: 24px; }
                .sub-agents { display: flex; flex-direction: column; gap: 16px; padding-left: 20px; border-left: 2px dashed #334155; margin-left: 20px; }

                .agent-node { background: #0f172a; border: 1px solid #334155; border-radius: 12px; overflow: hidden; transition: all 0.3s; }
                .agent-node.active { border-color: #3b82f6; box-shadow: 0 0 20px rgba(59, 130, 246, 0.1); }
                .agent-node.success { border-color: #22c55e; }

                .agent-header { padding: 12px; background: #1e293b; border-bottom: 1px solid #334155; display: flex; align-items: center; gap: 12px; }
                .agent-icon { width: 32px; height: 32px; background: #334155; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: 700; }
                .agent-meta { flex: 1; }
                .agent-name { display: block; font-size: 14px; font-weight: 600; }
                .agent-role { display: block; font-size: 11px; color: #94a3b8; }
                .status-indicator { width: 8px; height: 8px; border-radius: 50%; background: #475569; }
                .status-indicator.active { background: #3b82f6; box-shadow: 0 0 10px #3b82f6; }
                .status-indicator.success { background: #22c55e; }

                .agent-logs { padding: 12px; font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #94a3b8; max-height: 150px; overflow-y: auto; }
                .log-line { margin-bottom: 4px; display: flex; gap: 8px; }
                .log-time { color: #475569; min-width: 50px; }
                .log-text { color: #cbd5e1; }
                .typing { color: #3b82f6; font-style: italic; }

                @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }
                @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
                .animate-slide-up { animation: slideUp 0.5s ease-out; }
                .animate-slide-in-right { animation: slideInRight 0.3s ease-out; }
            `}</style>
        </div>
    );
};

export default GovernmentIntake;
