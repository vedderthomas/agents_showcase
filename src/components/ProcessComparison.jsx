import React, { useState, useEffect } from 'react';
import '../styles/ModernTheme.css';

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
                        { title: 'Dossier Vorming', duration: '2 weken', desc: 'Verzamelen medische stukken en rapporten.' },
                        { title: 'Medische Beoordeling', duration: '6 weken', desc: 'Verzekeringsarts beoordeelt belastbaarheid.' },
                        { title: 'Arbeidsdeskundige', duration: '4 weken', desc: 'Onderzoek naar verdiencapaciteit.' },
                        { title: 'Besluitvorming', duration: '2 weken', desc: 'Opstellen en controleren beschikking.' },
                        { title: 'Verzending', duration: '2 dagen', desc: 'Postverwerking en verzending.' }
                    ],
                    agent: [
                        { title: 'Dossier Analyse', duration: 'Instant', desc: 'AI analyseert alle documenten direct.' },
                        { title: 'Medische Check', duration: '500ms', desc: 'Vergelijking met FML standaarden.' },
                        { title: 'Arbeidsmatch', duration: '300ms', desc: 'Automatische matching met CBBS.' },
                        { title: 'Besluit Genereren', duration: '100ms', desc: 'Conceptbesluit direct gereed.' },
                        { title: 'Digitaal Verzenden', duration: 'Instant', desc: 'Beschikking in MijnUWV.' }
                    ],
                    humanTime: '~14 Weken',
                    agentTime: '< 1 Seconde'
                };
            case 'Bezwaar WW':
                return {
                    human: [
                        { title: 'Ontvangst & Scan', duration: '1 week', desc: 'Postkamer verwerkt bezwaarschrift.' },
                        { title: 'Juridische Intake', duration: '2 weken', desc: 'Jurist beoordeelt ontvankelijkheid.' },
                        { title: 'Hoorzitting', duration: '4 weken', desc: 'Inplannen en houden van hoorzitting.' },
                        { title: 'Heroverweging', duration: '3 weken', desc: 'Nieuw besluit formuleren.' },
                        { title: 'Verzending', duration: '2 dagen', desc: 'Beslissing op bezwaar versturen.' }
                    ],
                    agent: [
                        { title: 'Digitale Intake', duration: 'Instant', desc: 'Directe analyse bezwaargronden.' },
                        { title: 'Juridische Check', duration: '400ms', desc: 'Validatie aan wet- en regelgeving.' },
                        { title: 'Sentiment Analyse', duration: '100ms', desc: 'Bepalen urgentie en toonzetting.' },
                        { title: 'Concept Besluit', duration: '200ms', desc: 'Voorstel voor afhandeling.' },
                        { title: 'Notificatie', duration: 'Instant', desc: 'Bericht aan behandelaar.' }
                    ],
                    humanTime: '~10 Weken',
                    agentTime: '< 1 Seconde'
                };
            case 'Wazo Aanvraag':
            case 'WAZO Verlof': // Handle both potential names
                return {
                    human: [
                        { title: 'Aanvraag Voorbereiden', duration: '2 dagen', desc: 'Werknemer verzamelt zwangerschapsverklaring.' },
                        { title: 'Inloggen Portaal', duration: '15 min', desc: 'Werkgever logt in op UWV portaal.' },
                        { title: 'Formulier Invullen', duration: '45 min', desc: 'Handmatige invoer gegevens.' },
                        { title: 'UWV Controle', duration: '4 weken', desc: 'Handmatige controle door medewerker.' },
                        { title: 'Besluit', duration: '2 dagen', desc: 'Brief per post.' }
                    ],
                    agent: [
                        { title: 'Signaal Ontvangen', duration: 'Instant', desc: 'HR systeem stuurt signaal.' },
                        { title: 'Data Ophalen', duration: '200ms', desc: 'Loongegevens uit polisadministratie.' },
                        { title: 'Regels Checken', duration: '100ms', desc: 'Verificatie 24-weken grens.' },
                        { title: 'Besluit Genereren', duration: '50ms', desc: 'Berekening dagloon en duur.' },
                        { title: 'Verzenden', duration: 'Instant', desc: 'Besluit in portaal.' }
                    ],
                    humanTime: '~4 Weken',
                    agentTime: '< 1 Seconde'
                };
            case 'WW Aanvraag':
            default:
                return {
                    human: [
                        { title: 'Inschrijven', duration: '1 uur', desc: 'Inschrijven als werkzoekende.' },
                        { title: 'Aanvraag Invullen', duration: '2 uur', desc: 'Uitgebreid formulier invullen.' },
                        { title: 'Gegevens Controle', duration: '4 weken', desc: 'Controle arbeidsverleden.' },
                        { title: 'Besluitvorming', duration: '2 weken', desc: 'Berekening hoogte en duur.' },
                        { title: 'Verzending', duration: '2 dagen', desc: 'Toekenningsbrief versturen.' }
                    ],
                    agent: [
                        { title: 'Aanvraag Start', duration: 'Instant', desc: 'DigiD login.' },
                        { title: 'Data Ophalen', duration: '300ms', desc: 'Suwinet gegevens ophalen.' },
                        { title: 'Recht Check', duration: '200ms', desc: 'Wekeneis en jareneis controle.' },
                        { title: 'Besluit Genereren', duration: '100ms', desc: 'Conceptbesluit klaar.' },
                        { title: 'Verzenden', duration: 'Instant', desc: 'Beschikking in Berichtenbox.' }
                    ],
                    humanTime: '~6 Weken',
                    agentTime: '< 1 Seconde'
                };
        }
    };

    const currentCaseType = activeCase ? activeCase.type : 'WW Aanvraag';
    const steps = getSteps(currentCaseType);
    const humanSteps = steps.human;
    const agentSteps = steps.agent;

    const startComparison = () => {
        setIsAnimating(true);
        setActiveStep(0);

        // Simulate Human Timeline (Slow)
        let humanInterval = setInterval(() => {
            setActiveStep(prev => {
                if (prev >= 4) {
                    clearInterval(humanInterval);
                    setIsAnimating(false);
                    return 5;
                }
                return prev + 1;
            });
        }, 1500); // 1.5s per step for human
    };

    return (
        <div className="comparison-container animate-fade-in">
            <div className="header-section">
                <h2>Human vs Agent: {currentCaseType}</h2>
                <p>Vergelijking van doorlooptijd en efficiëntie</p>
                {!isAnimating && activeStep === 0 && (
                    <button className="btn-start-comparison" onClick={startComparison}>
                        ▶ Start Vergelijking
                    </button>
                )}
                {!isAnimating && activeStep > 0 && (
                    <button className="btn-reset-comparison" onClick={() => setActiveStep(0)}>
                        ↺ Reset
                    </button>
                )}
            </div>

            <div className="comparison-grid">
                {/* Human Column */}
                <div className="process-column human">
                    <div className="column-header">
                        <div className="icon">👤</div>
                        <h3>Huidig Proces</h3>
                        <span className="total-time">Doorlooptijd: {steps.humanTime}</span>
                    </div>
                    <div className="timeline">
                        {humanSteps.map((step, index) => (
                            <div key={index} className={`timeline-item ${index < activeStep ? 'completed' : ''} ${index === activeStep && isAnimating ? 'active' : ''}`}>
                                <div className="time-marker">
                                    <div className="dot"></div>
                                    <div className="line"></div>
                                </div>
                                <div className="content">
                                    <h4>{step.title}</h4>
                                    <span className="duration">⏱ {step.duration}</span>
                                    <p>{step.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* VS Divider */}
                <div className="vs-divider">
                    <span>VS</span>
                </div>

                {/* Agent Column */}
                <div className="process-column agent">
                    <div className="column-header">
                        <div className="icon">🤖</div>
                        <h3>Agent Proces</h3>
                        <span className="total-time">Doorlooptijd: {steps.agentTime}</span>
                    </div>
                    <div className="timeline">
                        {agentSteps.map((step, index) => (
                            <div key={index} className={`timeline-item ${isAnimating || activeStep > 0 ? 'completed' : ''}`}>
                                <div className="time-marker">
                                    <div className="dot"></div>
                                    <div className="line"></div>
                                </div>
                                <div className="content">
                                    <h4>{step.title}</h4>
                                    <span className="duration">⚡ {step.duration}</span>
                                    <p>{step.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <style>{`
                .comparison-container {
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 24px;
                }

                .header-section {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                }

                .btn-start-comparison {
                    background: var(--primary-color);
                    color: white;
                    border: none;
                    padding: 12px 32px;
                    border-radius: 24px;
                    font-size: 1.1rem;
                    font-weight: 600;
                    cursor: pointer;
                    margin-top: 16px;
                    box-shadow: var(--shadow-md);
                    transition: transform 0.2s;
                }

                .btn-start-comparison:hover {
                    transform: scale(1.05);
                }

                .btn-reset-comparison {
                    background: white;
                    border: 1px solid var(--border-color);
                    padding: 8px 24px;
                    border-radius: 24px;
                    cursor: pointer;
                    margin-top: 16px;
                }

                .comparison-grid {
                    display: grid;
                    grid-template-columns: 1fr auto 1fr;
                    gap: 32px;
                    flex: 1;
                    overflow-y: auto;
                    padding: 0 20px;
                }

                .process-column {
                    background: white;
                    border-radius: 20px;
                    padding: 24px;
                    box-shadow: var(--shadow-sm);
                    border: 1px solid var(--border-color);
                }

                .process-column.human {
                    border-top: 4px solid #6c757d;
                }

                .process-column.agent {
                    border-top: 4px solid #00C853;
                }

                .column-header {
                    text-align: center;
                    margin-bottom: 32px;
                    padding-bottom: 16px;
                    border-bottom: 1px solid var(--border-color);
                }

                .column-header .icon {
                    font-size: 3rem;
                    margin-bottom: 8px;
                }

                .total-time {
                    display: block;
                    margin-top: 8px;
                    font-weight: 700;
                    color: var(--text-secondary);
                    background: #f8f9fa;
                    padding: 4px 12px;
                    border-radius: 12px;
                    width: fit-content;
                    margin-left: auto;
                    margin-right: auto;
                }

                .timeline {
                    display: flex;
                    flex-direction: column;
                    gap: 0;
                }

                .timeline-item {
                    display: flex;
                    gap: 16px;
                    padding-bottom: 24px;
                    position: relative;
                    opacity: 0.4;
                    transition: opacity 0.5s;
                }

                .timeline-item.completed, .timeline-item.active {
                    opacity: 1;
                }

                .time-marker {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    width: 24px;
                }

                .dot {
                    width: 16px;
                    height: 16px;
                    border-radius: 50%;
                    background: #e0e0e0;
                    z-index: 2;
                    transition: background 0.3s;
                }

                .completed .dot {
                    background: #28a745;
                }

                .active .dot {
                    background: var(--primary-color);
                    box-shadow: 0 0 0 4px rgba(0, 119, 255, 0.2);
                }

                .line {
                    flex: 1;
                    width: 2px;
                    background: #e0e0e0;
                    margin-top: 4px;
                    min-height: 40px;
                }

                .timeline-item:last-child .line {
                    display: none;
                }

                .content h4 {
                    margin: 0 0 4px 0;
                    font-size: 1rem;
                }

                .duration {
                    font-size: 0.8rem;
                    font-weight: 600;
                    color: var(--text-secondary);
                    display: block;
                    margin-bottom: 4px;
                }

                .content p {
                    margin: 0;
                    font-size: 0.9rem;
                    color: var(--text-secondary);
                    line-height: 1.4;
                }

                .vs-divider {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .vs-divider span {
                    background: #f0f2f5;
                    padding: 12px;
                    border-radius: 50%;
                    font-weight: 900;
                    color: #999;
                    font-size: 0.9rem;
                }
            `}</style>
        </div>
    );
};

export default ProcessComparison;
