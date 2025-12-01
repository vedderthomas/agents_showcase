import { useState, useEffect, useCallback, useRef } from 'react';

export const AGENT_STEPS = {
    IDLE: 'IDLE',
    ANALYZING: 'ANALYZING',
    DELEGATING: 'DELEGATING',
    WORKING: 'WORKING',
    SYNTHESIZING: 'SYNTHESIZING',
    REVIEW: 'REVIEW',     // System finished, waiting for user to open
    IN_REVIEW: 'IN_REVIEW', // User is reviewing data
    APPROVED: 'APPROVED'
};

export const useSimulation = (initialCase) => {
    const [status, setStatus] = useState(AGENT_STEPS.IDLE);
    const [activeAgents, setActiveAgents] = useState([]);
    const [agentStates, setAgentStates] = useState({});
    const [logs, setLogs] = useState([]);
    const [caseData, setCaseData] = useState(initialCase);

    const timeouts = useRef([]);

    const addTimeout = (callback, delay) => {
        const id = setTimeout(callback, delay);
        timeouts.current.push(id);
        return id;
    };

    const clearTimeouts = () => {
        timeouts.current.forEach(id => clearTimeout(id));
        timeouts.current = [];
    };

    useEffect(() => {
        clearTimeouts();
        setCaseData(initialCase);
        setStatus(AGENT_STEPS.IDLE);
        setLogs([]);
        setActiveAgents([]);
        setAgentStates({});
        return () => clearTimeouts();
    }, [initialCase]);

    const addLog = (message, agent = 'Orchestrator') => {
        setLogs(prev => [...prev, { timestamp: new Date().toLocaleTimeString(), source: agent, message }]);
    };

    const updateAgentState = (agentId, newState) => {
        setAgentStates(prev => ({
            ...prev,
            [agentId]: { ...prev[agentId], ...newState }
        }));
    };

    const startWorkflow = useCallback(() => {
        if (!caseData) return;

        setStatus(AGENT_STEPS.ANALYZING);
        setAgentStates({});
        addLog(`Nieuwe zaak ontvangen: ${caseData.type}. Analyseren van vereisten...`);

        // Step 1: Analyze
        addTimeout(() => {
            setStatus(AGENT_STEPS.DELEGATING);
            addLog(`Zaaktype geïdentificeerd: ${caseData.type}. Taken delegeren...`);

            // Step 2: Delegate & Work
            addTimeout(() => {
                setStatus(AGENT_STEPS.WORKING);

                // Define agents based on case type
                let agents = [];
                if (caseData.type === 'WIA Beoordeling') {
                    agents = ['MedicalAgent', 'LaborExpert', 'SystemSpecialist'];
                } else if (caseData.type === 'Bezwaar WW') {
                    agents = ['SentimentAgent', 'LegalAgent', 'SystemSpecialist'];
                } else {
                    agents = ['DossierAnalyst', 'LawDoctor', 'SystemSpecialist'];
                }

                setActiveAgents(agents);
                agents.forEach(agent => updateAgentState(agent, { status: 'working' }));
                addLog(`Agenten geactiveerd: ${agents.join(', ')}.`);

                // Simulate Agents Finishing
                addTimeout(() => {
                    if (caseData.type === 'WIA Beoordeling') {
                        addLog('Medisch Adviseur: Medische historie beoordeeld. Situatie stabiel.', 'MedicalAgent');
                        updateAgentState('MedicalAgent', {
                            status: 'done',
                            data: { documents: ['Medisch Verslag', 'FML Lijst'], extractedData: { name: 'S. de Vries', bsn: '987654321', date: '23-11-2024' } }
                        });
                    } else if (caseData.type === 'Bezwaar WW') {
                        addLog('Sentiment Agent: Hoge stress gedetecteerd in brief. Advies: Bel burger.', 'SentimentAgent');
                        updateAgentState('SentimentAgent', {
                            status: 'done',
                            data: { documents: ['Bezwaarschrift', 'Beslissing WW'], extractedData: { name: 'K. Yilmaz', bsn: '567890123', date: '22-11-2024' } }
                        });
                    } else {
                        addLog('Dossier Analist: Documenten samengevat. Ontbrekende ontslagbrief gesignaleerd.', 'DossierAnalyst');
                        updateAgentState('DossierAnalyst', {
                            status: 'done',
                            data: {
                                documents: ['Aanvraagformulier', 'Arbeidscontract', 'Ontslagbrief'],
                                missingDocs: 'Ontslagbrief (Pagina 2)',
                                extractedData: { name: 'J. Jansen', bsn: '123456789', date: '24-11-2024' }
                            }
                        });
                    }
                }, 1500);

                addTimeout(() => {
                    addLog('Systeem Specialist: Historie opgehaald uit Suwinet.', 'SystemSpecialist');
                    updateAgentState('SystemSpecialist', { status: 'done', result: 'Historie OK' });
                }, 2500);

                addTimeout(() => {
                    if (caseData.type === 'WIA Beoordeling') {
                        addLog('Arbeidsdeskundige: FML gematcht met arbeidsmarkt. Klasse 35-80%.', 'LaborExpert');
                        updateAgentState('LaborExpert', {
                            status: 'done',
                            data: {
                                historyCheck: 'Arbeidsverleden sluit aan',
                                summary: 'Op basis van de FML (Functionele Mogelijkheden Lijst) zijn 3 passende functies geselecteerd: Productiemedewerker, Inpakker, Koerier. Het berekende loonverlies bedraagt 60%.',
                                rightsAndDuties: [
                                    { text: 'Recht op WGA-uitkering (loongerelateerd)', article: 'Art. 54 WIA' },
                                    { text: 'Plicht om passende arbeid te accepteren', article: 'Art. 30 WIA' },
                                    { text: 'Plicht tot actieve re-integratie', article: 'Art. 29 WIA' }
                                ],
                                recommendation: 'WIA uitkering toekennen. Arbeidsongeschiktheidspercentage: 60%. Klasse 35-80%.'
                            }
                        });
                    } else if (caseData.type === 'Bezwaar WW') {
                        addLog('Juridisch Agent: Bezwaargronden valide. Herbeoordeling vereist.', 'LegalAgent');
                        updateAgentState('LegalAgent', {
                            status: 'done',
                            data: {
                                complianceIssue: 'Bezwaar gegrond',
                                summary: 'De bezwaargronden zijn juridisch valide. Er is nieuwe medische informatie aangeleverd die niet is meegenomen in het oorspronkelijke besluit. Sentiment analyse toont hoge urgentie.',
                                rightsAndDuties: [
                                    { text: 'Recht op herbeoordeling van het besluit', article: 'Art. 7:11 Awb' },
                                    { text: 'Recht op hoor en wederhoor', article: 'Art. 7:2 Awb' },
                                    { text: 'Plicht om mee te werken aan medisch onderzoek', article: 'Art. 34 WIA' }
                                ],
                                recommendation: 'Herbeoordeling starten en medisch onderzoek inplannen.'
                            }
                        });
                    } else {
                        addLog('Wetsdokter: Rechtmatigheid gecheckt. Gat in historie vereist toelichting.', 'LawDoctor');
                        updateAgentState('LawDoctor', {
                            status: 'done',
                            data: {
                                complianceIssue: 'Gat in arbeidsverleden',
                                historyCheck: '2018-2020 ontbreekt',
                                summary: 'Cliënt heeft de wachttijd van 104 weken volledig doorlopen. Er is sprake van een structurele medische beperking (M79.7). Re-integratie inspanningen van werkgever zijn als voldoende beoordeeld.',
                                rightsAndDuties: [
                                    { text: 'Recht op WIA-uitkering (WGA) per 01-12-2024', article: 'Art. 54 WIA' },
                                    { text: 'Plicht tot doorgeven van wijzigingen', article: 'Art. 27 WIA' },
                                    { text: 'Plicht tot actieve sollicitatie', article: 'Art. 30 WIA' }
                                ],
                                recommendation: 'Verzoek om toelichting versturen aan burger.',
                                legalReferences: [
                                    { code: 'WW Art. 24', title: 'Verplichtingen werknemer', description: 'De werknemer voorkomt dat hij werkloos is of blijft.' },
                                    { code: 'BW 7:669', title: 'Redelijke grond', description: 'Ontslag vereist een redelijke grond zoals bedrijfseconomische redenen.' }
                                ]
                            }
                        });
                    }

                    // Step 3: Synthesize
                    setActiveAgents([]);
                    setStatus(AGENT_STEPS.SYNTHESIZING);
                    addLog('Alle taken voltooid. Conceptbesluit opstellen...');

                    addTimeout(() => {
                        setStatus(AGENT_STEPS.REVIEW);
                        addLog('Conceptbesluit gereed. Wachten op controle medewerker.');

                        // Prepare final communicator data
                        // Prepare final communicator data
                        let finalMessage = '';
                        if (caseData.type === 'WIA Beoordeling') {
                            finalMessage = 'Op basis van de medische en arbeidskundige beoordeling hebben wij besloten u een WIA-uitkering toe te kennen...';
                        } else if (caseData.type === 'Bezwaar WW') {
                            finalMessage = 'Wij hebben uw bezwaar ontvangen en beoordeeld. Wij zien aanleiding om uw situatie opnieuw te bekijken...';
                        } else {
                            finalMessage = 'Na aanleiding van uw aanvraag hebben wij een onduidelijkheid geconstateerd in uw arbeidsverleden...';
                        }

                        updateAgentState('Communicator', {
                            status: 'ready',
                            data: {
                                recipient: caseData.recipient,
                                actionType: 'Besluit',
                                message: finalMessage
                            }
                        });

                    }, 1500);

                }, 4000);

            }, 1000);
        }, 1500);
    }, [caseData]);

    const openReview = () => {
        setStatus(AGENT_STEPS.IN_REVIEW);
        addLog('Dossier geopend voor review.');
    };

    const approveCase = () => {
        setStatus(AGENT_STEPS.APPROVED);
        addLog('Zaak goedgekeurd door medewerker.');
    };

    const selectCase = (newCase) => {
        setCaseData(newCase);
        setStatus(AGENT_STEPS.IDLE);
        setLogs([]);
        setActiveAgents([]);
        setAgentStates({});
        clearTimeouts();
    };

    const resetSimulation = () => {
        setStatus(AGENT_STEPS.IDLE);
        setLogs([]);
        setActiveAgents([]);
        setAgentStates({});
        clearTimeouts();
    };

    return {
        simulationStatus: status,
        activeCase: caseData,
        activeAgents,
        agentStates,
        logs,
        startSimulation: startWorkflow,
        selectCase,
        openReview,
        approveAction: approveCase,
        resetSimulation,
        AGENT_STEPS
    };
};
