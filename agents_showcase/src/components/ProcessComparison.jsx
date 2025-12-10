import React, { useState, useEffect } from 'react';

const ProcessComparison = ({ activeCase }) => {
    const [activeStep, setActiveStep] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);

    // Reset when case changes
    useEffect(() => {
        setActiveStep(0);
        setIsAnimating(false);
    }, [activeCase]);

    const getSteps = (type) => {
        switch (type) {
            case 'WIA Beoordeling':
                return {
                    human: [
                        { title: 'Postkamer & Scanning', duration: '2 dagen', desc: 'Fysieke post openen, scannen en indexeren.' },
                        { title: 'Toewijzing Behandelaar', duration: '1 week', desc: 'Wachten op beschikbaarheid in werkvoorraad.' },
                        { title: 'Dossier Analyse (Handmatig)', duration: '2 weken', desc: 'Lezen van PDF\'s en medische stukken.' },
                        { title: 'Medische Beoordeling', duration: '6 weken', desc: 'Fysiek spreekuur en rapportage arts.' },
                        { title: 'Arbeidsdeskundig Onderzoek', duration: '4 weken', desc: 'Fysiek gesprek en CBBS raadpleging.' },
                        { title: 'Besluit Opstellen', duration: '1 week', desc: 'Handmatig invullen Word-sjablonen.' },
                        { title: 'Vier-ogen Principe', duration: '3 dagen', desc: 'Collegiale toetsing en correcties.' },
                        { title: 'Printen & Verzenden', duration: '2 dagen', desc: 'Postverwerking en verzending.' }
                    ],
                    agent: [
                        { title: 'Inkomend Signaal (API)', duration: '10ms', desc: 'Directe trigger via beveiligde gateway.' },
                        { title: 'OCR & NLP Parsing', duration: '200ms', desc: 'Tekstherkenning en entiteit-extractie.' },
                        { title: 'RPA Data Retrieval', duration: '400ms', desc: 'Ophalen Suwinet, BRP en Polis gegevens.' },
                        { title: 'Semantic Analysis', duration: '150ms', desc: 'Contextuele analyse van medische tekst.' },
                        { title: 'Rule Engine Validation', duration: '50ms', desc: 'Toetsing aan WIA wet- en regelgeving.' },
                        { title: 'Anomaly Detection', duration: '100ms', desc: 'AI-check op inconsistenties/fraude.' },
                        { title: 'Decision Logic', duration: '50ms', desc: 'Genereren besluit op basis van feiten.' },
                        { title: 'Digital Notification', duration: '20ms', desc: 'Push naar MijnUWV en Berichtenbox.' }
                    ],
                    humanTime: '~14 Weken',
                    agentTime: '0.98 Seconden'
                };
            case 'Bezwaar WW':
                return {
                    human: [
                        { title: 'Postkamer Ontvangst', duration: '3 dagen', desc: 'Registratie en scanning bezwaarschrift.' },
                        { title: 'Juridische Intake', duration: '2 weken', desc: 'Beoordeling ontvankelijkheid door jurist.' },
                        { title: 'Dossier Opvragen', duration: '1 week', desc: 'Interne aanvraag brondocumenten.' },
                        { title: 'Hoorzitting Plannen', duration: '2 weken', desc: 'Agenda coördinatie met burger.' },
                        { title: 'Hoorzitting Houden', duration: '1 uur', desc: 'Fysieke of telefonische zitting.' },
                        { title: 'Heroverweging', duration: '3 weken', desc: 'Juridische analyse en besluitvorming.' },
                        { title: 'Besluit Schrijven', duration: '1 week', desc: 'Opstellen juridisch correcte brief.' },
                        { title: 'Verzending', duration: '2 dagen', desc: 'Aangetekende verzending.' }
                    ],
                    agent: [
                        { title: 'Digitale Intake', duration: '50ms', desc: 'Directe analyse bezwaargronden.' },
                        { title: 'Legal Knowledge Graph', duration: '300ms', desc: 'Mapping op relevante jurisprudentie.' },
                        { title: 'Sentiment Analyse', duration: '100ms', desc: 'Urgentie en emotie detectie.' },
                        { title: 'Fact Verification', duration: '200ms', desc: 'Kruischeck met systeemgegevens.' },
                        { title: 'Prediction Model', duration: '150ms', desc: 'Voorspelling kans van slagen.' },
                        { title: 'Concept Generatie', duration: '200ms', desc: 'LLM genereert conceptbesluit.' },
                        { title: 'Human-in-the-Loop', duration: 'Var', desc: 'Signaal naar jurist voor review.' },
                        { title: 'Instant Feedback', duration: '50ms', desc: 'Statusupdate in portaal.' }
                    ],
                    humanTime: '~10 Weken',
                    agentTime: '1.2 Seconden'
                };
            default: // WW Aanvraag
                return {
                    human: [
                        { title: 'Inschrijven Werkzoekende', duration: '1 uur', desc: 'Burger vult formulieren in op werk.nl.' },
                        { title: 'Aanvraag Indienen', duration: '45 min', desc: 'Handmatige invoer 20+ schermen.' },
                        { title: 'Gegevens Verificatie', duration: '2 weken', desc: 'Medewerker controleert arbeidsverleden.' },
                        { title: 'Werkgevers Check', duration: '1 week', desc: 'Opvragen ontbrekende gegevens.' },
                        { title: 'Berekening Dagloon', duration: '1 week', desc: 'Handmatige controle polisadministratie.' },
                        { title: 'Besluitvorming', duration: '3 dagen', desc: 'Definitieve toekenning/afwijzing.' },
                        { title: 'Betaalopdracht', duration: '1 dag', desc: 'Invoer in financieel systeem.' },
                        { title: 'Brief Verzenden', duration: '2 dagen', desc: 'Printen en postbezorging.' }
                    ],
                    agent: [
                        { title: 'DigiD Authenticatie', duration: '200ms', desc: 'Veilige identiteitsvaststelling.' },
                        { title: 'Suwinet Data Fetch', duration: '300ms', desc: 'Real-time ophalen arbeidsverleden.' },
                        { title: 'Eligibility Check', duration: '100ms', desc: 'Validatie wekeneis en jareneis.' },
                        { title: 'Salary Calculation', duration: '50ms', desc: 'Algoritmische dagloonberekening.' },
                        { title: 'Fraud Detection', duration: '100ms', desc: 'Patroonherkenning op onregelmatigheden.' },
                        { title: 'Decision Engine', duration: '50ms', desc: 'Automatisch besluit genereren.' },
                        { title: 'Payment Trigger', duration: '20ms', desc: 'API call naar betalingssysteem.' },
                        { title: 'Digital Delivery', duration: '10ms', desc: 'Beschikking in Berichtenbox.' }
                    ],
                    humanTime: '~6 Weken',
                    agentTime: '0.83 Seconden'
                };
        }
    };

    const currentCaseType = activeCase ? activeCase.type : 'WW Aanvraag';
    const steps = getSteps(currentCaseType);

    const startComparison = () => {
        setIsAnimating(true);
        setActiveStep(0);

        // Simulate Human Timeline (Slow)
        let humanInterval = setInterval(() => {
            setActiveStep(prev => {
                if (prev >= 7) {
                    clearInterval(humanInterval);
                    setIsAnimating(false);
                    return 8;
                }
                return prev + 1;
            });
        }, 1200); // 1.2s per step for human
    };

    return (
        <div className="blueprint-container animate-fade-in">
            {/* Grid Background */}
            <div className="blueprint-grid"></div>

            <div className="blueprint-header">
                <div className="tech-badge">SYSTEM_COMPARISON_V2.4</div>
                <h2>{currentCaseType.toUpperCase()} // WORKFLOW_ANALYSIS</h2>
                <div className="header-stats">
                    <div className="stat-box">
                        <span className="label">LEGACY_PROCESS</span>
                        <span className="value human">{steps.humanTime}</span>
                    </div>
                    <div className="stat-box">
                        <span className="label">AI_AGENT_CORE</span>
                        <span className="value agent">{steps.agentTime}</span>
                    </div>
                </div>

                {!isAnimating && activeStep === 0 && (
                    <button className="btn-blueprint-start" onClick={startComparison}>
                        [ INITIATE_SEQUENCE ]
                    </button>
                )}
                {!isAnimating && activeStep > 0 && (
                    <button className="btn-blueprint-reset" onClick={() => setActiveStep(0)}>
                        [ RESET_SYSTEM ]
                    </button>
                )}
            </div>

            <div className="blueprint-content">
                {/* Human Column */}
                <div className="blueprint-column human-col">
                    <div className="col-header">
                        <div className="icon-box">👤</div>
                        <h3>HUMAN_WORKFLOW</h3>
                        <div className="status-line"></div>
                    </div>
                    <div className="step-list">
                        {steps.human.map((step, index) => (
                            <div key={index} className={`step-item ${index < activeStep ? 'completed' : ''} ${index === activeStep && isAnimating ? 'active' : ''}`}>
                                <div className="step-index">{(index + 1).toString().padStart(2, '0')}</div>
                                <div className="step-details">
                                    <h4>{step.title}</h4>
                                    <span className="step-meta">{step.duration} // {step.desc}</span>
                                </div>
                                <div className="step-status">
                                    {index < activeStep ? '[DONE]' : index === activeStep && isAnimating ? '[PROC]' : '[WAIT]'}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Center Tech Graphic */}
                <div className="center-graphic">
                    <div className="line-vertical"></div>
                    <div className="vs-circle">VS</div>
                    <div className="line-vertical"></div>
                </div>

                {/* Agent Column */}
                <div className="blueprint-column agent-col">
                    <div className="col-header">
                        <div className="icon-box">🤖</div>
                        <h3>AI_AGENT_CORE</h3>
                        <div className="status-line"></div>
                    </div>
                    <div className="step-list">
                        {steps.agent.map((step, index) => (
                            <div key={index} className={`step-item ${isAnimating || activeStep > 0 ? 'completed' : ''}`}>
                                <div className="step-index">{(index + 1).toString().padStart(2, '0')}</div>
                                <div className="step-details">
                                    <h4>{step.title}</h4>
                                    <span className="step-meta">{step.duration} // {step.desc}</span>
                                </div>
                                <div className="step-status">
                                    {isAnimating || activeStep > 0 ? '[DONE]' : '[IDLE]'}
                                </div>
                            </div>
                        ))}
                    </div>
                    {/* Scanning Line Effect */}
                    {(isAnimating || activeStep > 0) && <div className="scan-line"></div>}
                </div>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&display=swap');

                .blueprint-container {
                    background-color: #0f172a; /* Dark Slate Blue */
                    color: #94a3b8;
                    font-family: 'JetBrains Mono', 'Courier New', monospace;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    position: relative;
                    overflow: hidden;
                    border-radius: 16px;
                    box-shadow: inset 0 0 40px rgba(0,0,0,0.5);
                    border: 1px solid #1e293b;
                }

                .blueprint-grid {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background-image: 
                        linear-gradient(rgba(30, 41, 59, 0.5) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(30, 41, 59, 0.5) 1px, transparent 1px);
                    background-size: 20px 20px;
                    pointer-events: none;
                    z-index: 0;
                }

                .blueprint-header {
                    position: relative;
                    z-index: 1;
                    padding: 24px;
                    text-align: center;
                    border-bottom: 1px solid #1e293b;
                    background: rgba(15, 23, 42, 0.9);
                }

                .tech-badge {
                    display: inline-block;
                    background: #1e293b;
                    color: #38bdf8;
                    padding: 4px 8px;
                    font-size: 0.7rem;
                    border-radius: 4px;
                    margin-bottom: 8px;
                    border: 1px solid #38bdf8;
                }

                .blueprint-header h2 {
                    color: #f8fafc;
                    font-size: 1.5rem;
                    margin: 0 0 16px 0;
                    letter-spacing: 1px;
                    text-shadow: 0 0 10px rgba(56, 189, 248, 0.3);
                }

                .header-stats {
                    display: flex;
                    justify-content: center;
                    gap: 32px;
                    margin-bottom: 24px;
                }

                .stat-box {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    background: #1e293b;
                    padding: 12px 24px;
                    border-radius: 8px;
                    border: 1px solid #334155;
                }

                .stat-box .label {
                    font-size: 0.7rem;
                    color: #64748b;
                    margin-bottom: 4px;
                }

                .stat-box .value {
                    font-size: 1.2rem;
                    font-weight: 700;
                }

                .stat-box .value.human { color: #f43f5e; }
                .stat-box .value.agent { color: #22c55e; text-shadow: 0 0 10px rgba(34, 197, 94, 0.4); }

                .btn-blueprint-start, .btn-blueprint-reset {
                    background: transparent;
                    border: 1px solid #38bdf8;
                    color: #38bdf8;
                    padding: 12px 32px;
                    font-family: inherit;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.2s;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                }

                .btn-blueprint-start:hover {
                    background: rgba(56, 189, 248, 0.1);
                    box-shadow: 0 0 15px rgba(56, 189, 248, 0.3);
                }

                .blueprint-content {
                    position: relative;
                    z-index: 1;
                    flex: 1;
                    display: grid;
                    grid-template-columns: 1fr auto 1fr;
                    padding: 24px;
                    gap: 24px;
                    overflow-y: auto;
                }

                .blueprint-column {
                    background: rgba(30, 41, 59, 0.3);
                    border: 1px solid #334155;
                    border-radius: 8px;
                    padding: 16px;
                    position: relative;
                }

                .col-header {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    margin-bottom: 20px;
                    padding-bottom: 12px;
                    border-bottom: 1px solid #334155;
                }

                .icon-box {
                    font-size: 1.5rem;
                }

                .col-header h3 {
                    margin: 0;
                    color: #e2e8f0;
                    font-size: 1rem;
                    font-weight: 700;
                }

                .step-list {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }

                .step-item {
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                    padding: 12px;
                    background: rgba(15, 23, 42, 0.5);
                    border: 1px solid #334155;
                    border-radius: 4px;
                    opacity: 0.5;
                    transition: all 0.3s;
                }

                .step-item.completed {
                    opacity: 1;
                    border-color: #475569;
                    background: rgba(30, 41, 59, 0.8);
                }

                .step-item.active {
                    opacity: 1;
                    border-color: #38bdf8;
                    background: rgba(56, 189, 248, 0.1);
                    box-shadow: 0 0 10px rgba(56, 189, 248, 0.1);
                }

                .human-col .step-item.active {
                    border-color: #f43f5e;
                    background: rgba(244, 63, 94, 0.1);
                    box-shadow: 0 0 10px rgba(244, 63, 94, 0.1);
                }

                .step-index {
                    font-size: 0.8rem;
                    color: #64748b;
                    font-weight: 700;
                    padding-top: 2px;
                }

                .step-details {
                    flex: 1;
                }

                .step-details h4 {
                    margin: 0 0 4px 0;
                    font-size: 0.9rem;
                    color: #e2e8f0;
                }

                .step-meta {
                    font-size: 0.7rem;
                    color: #94a3b8;
                    display: block;
                }

                .step-status {
                    font-size: 0.7rem;
                    font-weight: 700;
                    color: #64748b;
                    padding-top: 2px;
                }

                .completed .step-status { color: #22c55e; }
                .active .step-status { color: #38bdf8; }
                .human-col .active .step-status { color: #f43f5e; }

                .center-graphic {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                }

                .line-vertical {
                    width: 1px;
                    background: #334155;
                    flex: 1;
                }

                .vs-circle {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: #0f172a;
                    border: 1px solid #334155;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 700;
                    color: #64748b;
                    margin: 10px 0;
                }

                .scan-line {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 2px;
                    background: #22c55e;
                    box-shadow: 0 0 10px #22c55e;
                    animation: scan 2s linear infinite;
                    pointer-events: none;
                }

                @keyframes scan {
                    0% { top: 0; opacity: 0; }
                    10% { opacity: 1; }
                    90% { opacity: 1; }
                    100% { top: 100%; opacity: 0; }
                }
            `}</style>
        </div>
    );
};

export default ProcessComparison;
