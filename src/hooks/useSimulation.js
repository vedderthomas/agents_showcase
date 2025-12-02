import { useState, useEffect, useCallback, useRef } from 'react';

export const AGENT_STEPS = {
    IDLE: 'IDLE',
    ANALYZING: 'ANALYZING',
    DELEGATING: 'DELEGATING',
    WORKING: 'WORKING',
    SYNTHESIZING: 'SYNTHESIZING',
    REVIEW: 'REVIEW',
    IN_REVIEW: 'IN_IN_REVIEW', // User is reviewing data
    APPROVED: 'APPROVED'
};

// Professional Scenarios
const SCENARIOS = {
    'WIA Beoordeling': {
        agents: ['MedicalAgent', 'LaborExpert', 'SystemSpecialist'],
        script: [
            { t: 0, source: 'Orchestrator', msg: "Start WIA-beoordeling voor cliënt S. de Vries (BSN: 987654321). MedicalAgent, start analyse van de FML." },
            { t: 1000, source: 'MedicalAgent', thought: "Analyseren FML rubrieken...", msg: "Dossier geopend. Re-integratieverslag (RIV) is compleet. Diagnose code M79.7 bevestigd. FML toont beperkingen in rubriek 4 (dynamische handelingen) en 5 (statische houdingen)." },
            { t: 2500, source: 'SystemSpecialist', thought: "Raadplegen Suwinet...", msg: "Suwinet check: Arbeidsverleden van 15 jaar als 'Bouwmedewerker' geverifieerd. Maatmanloon berekend op €3.250 bruto/maand." },
            { t: 4000, source: 'MedicalAgent', thought: "Prognose modeleren...", msg: "Aanvulling: Prognose is stabiel, maar tillen >10kg is blijvend uitgesloten. Arbeidsdeskundige, graag duiding." },
            { t: 5500, source: 'LaborExpert', thought: "Matchen CBBS functies...", msg: "Duidelijk. Ik match de FML met het CBBS systeem... De maatmanfunctie 'Bouwmedewerker' vervalt door de til-beperking." },
            { t: 7000, source: 'LaborExpert', thought: "Berekenen restcapaciteit...", msg: "Alternatieve functies gevonden: 1. Assemblagemedewerker (SBC 267040), 2. Parkeercontroleur, 3. Koerier (Licht). Restverdiencapaciteit berekend." },
            { t: 8500, source: 'LaborExpert', thought: "Vaststellen AO-klasse...", msg: "Berekening: (Maatmanloon - Restcapaciteit) / Maatmanloon = 60,4% arbeidsongeschikt. Dit valt in klasse 35-80%." },
            { t: 10000, source: 'Orchestrator', msg: "Conclusie helder. WGA-uitkering toekennen op basis van 60,4%. Communicator, stel de beschikking op." },
            { t: 11500, source: 'Communicator', msg: "Beschikking opgesteld. Toekenning WGA 35-80 (60,4%). Klaar voor verzending." }
        ],
        finalData: {
            status: 'done',
            data: {
                documents: ['Medisch Verslag', 'FML Lijst', 'Arbeidsdeskundig Rapport'],
                extractedData: { name: 'S. de Vries', bsn: '987654321', date: '23-11-2024' },
                keyFindings: {
                    'Diagnose': 'M79.7 (Stabiel)',
                    'Beperking': 'Tillen >10kg',
                    'Maatmanloon': '€3.250 / mnd',
                    'AO Percentage': '60,4% (WGA 35-80)'
                },
                summary: 'Op basis van de FML (Functionele Mogelijkheden Lijst) zijn 3 passende functies geselecteerd: Productiemedewerker, Inpakker, Koerier. Het berekende loonverlies bedraagt 60,4%.',
                rightsAndDuties: [
                    { text: 'Recht op WGA-uitkering (loongerelateerd)', article: 'Art. 54 WIA' },
                    { text: 'Plicht om passende arbeid te accepteren', article: 'Art. 30 WIA' },
                    { text: 'Plicht tot actieve re-integratie', article: 'Art. 29 WIA' }
                ],
                recommendation: 'WIA uitkering toekennen. Arbeidsongeschiktheidspercentage: 60,4%. Klasse 35-80%.',
                letterContent: {
                    subject: 'Beslissing over uw WIA-uitkering',
                    body: `Geachte heer/mevrouw De Vries,

U heeft een WIA-uitkering aangevraagd. In deze brief leest u onze beslissing.

**U krijgt een WGA-uitkering**
U bent voor 60,4% arbeidsongeschikt. Dat betekent dat u door uw ziekte nu 60,4% minder kunt verdienen dan voordat u ziek werd. Omdat dit percentage tussen de 35% en 80% ligt, krijgt u een WGA-uitkering.

**Hoe hebben wij dit berekend?**
Onze verzekeringsarts heeft vastgesteld wat u lichamelijk en geestelijk nog kunt doen. Daarna heeft onze arbeidsdeskundige bekeken welk werk daarbij past.
*   Uw oude loon was: € 3.250,00 per maand.
*   Met passend werk kunt u nog verdienen: € 1.287,00 per maand.
*   Het verschil is uw inkomensverlies.

**Wat betekent dit voor u?**
U ontvangt binnenkort een eerste betaling. Wij maken samen met u een plan om te kijken of u in de toekomst weer (meer) kunt werken.

Met vriendelijke groet,

UWV`
                }
            }
        }
    },
    'Bezwaar WW': {
        agents: ['SentimentAgent', 'LegalAgent', 'SystemSpecialist'],
        script: [
            { t: 0, source: 'Orchestrator', msg: "Bezwaarschrift ontvangen inzake afwijzing WW (K. Yilmaz). SentimentAgent, analyseer de urgentie. LegalAgent, toets de gronden." },
            { t: 1000, source: 'SentimentAgent', thought: "Analyseren toonzetting...", msg: "Sentiment analyse: Score 0.89 (Zeer Hoog). Kernwoorden: 'huisuitzetting', 'financiële nood', 'onrechtvaardig'. Prioriteit: HOOG." },
            { t: 2500, source: 'LegalAgent', thought: "Jurisprudentie checken...", msg: "Ik bestudeer het bezwaar... Cliënt beroept zich op 'verschoonbare werkloosheid' ex Art. 24 WW. Er is een nieuw stuk ingebracht: 'Verklaring van Faillissement Werkgever'." },
            { t: 4500, source: 'SystemSpecialist', thought: "Database doorzoeken...", msg: "Check oorspronkelijk besluit: Afwijzing was gebaseerd op 'Verwijtbare werkloosheid' (zelf ontslag genomen). Dit nieuwe document ontbrak in het bronsysteem." },
            { t: 6000, source: 'LegalAgent', thought: "Heroverwegen besluit...", msg: "Dat verandert de zaak. Dit is een 'novum' (nieuw feit). Met de faillissementsverklaring is het ontslag niet verwijtbaar." },
            { t: 7500, source: 'Orchestrator', msg: "Akkoord. We herzien het besluit. WW met terugwerkende kracht toekennen." },
            { t: 9000, source: 'Communicator', msg: "Beslissing op bezwaar gereed. Bezwaar gegrond verklaard o.b.v. novum. Excuses en nabetaling opgenomen." }
        ],
        finalData: {
            status: 'done',
            data: {
                documents: ['Bezwaarschrift', 'Beslissing WW', 'Faillissementsverklaring'],
                extractedData: { name: 'K. Yilmaz', bsn: '567890123', date: '22-11-2024' },
                keyFindings: {
                    'Sentiment': '0.89 (Urgent)',
                    'Nieuw Stuk': 'Faillissementsverklaring',
                    'Oordeel': 'Verschoonbaar',
                    'Actie': 'Herziening Besluit'
                },
                complianceIssue: 'Bezwaar gegrond',
                summary: 'De bezwaargronden zijn juridisch valide. Er is nieuwe medische informatie aangeleverd die niet is meegenomen in het oorspronkelijke besluit. Sentiment analyse toont hoge urgentie.',
                rightsAndDuties: [
                    { text: 'Recht op herbeoordeling van het besluit', article: 'Art. 7:11 Awb' },
                    { text: 'Recht op hoor en wederhoor', article: 'Art. 7:2 Awb' },
                    { text: 'Plicht om mee te werken aan medisch onderzoek', article: 'Art. 34 WIA' }
                ],
                recommendation: 'Herbeoordeling starten en medisch onderzoek inplannen.',
                letterContent: {
                    subject: 'Beslissing op uw bezwaar',
                    body: `Geachte heer/mevrouw Yilmaz,

U heeft bezwaar gemaakt tegen onze beslissing om u geen WW-uitkering te geven. Wij hebben uw bezwaar bekeken en u heeft gelijk.

**Wat hebben wij besloten?**
Wij verklaren uw bezwaar gegrond. Dit betekent dat onze vorige beslissing vervalt. U krijgt alsnog een WW-uitkering.

**Waarom dit nieuwe besluit?**
U heeft ons een 'Verklaring van Faillissement' gestuurd. Dit document hadden wij eerder niet. Hieruit blijkt dat u niet zelf ontslag heeft genomen, maar dat uw werkgever failliet is gegaan. U kon hier niets aan doen. Daarom heeft u recht op een uitkering.

**Onze excuses**
Het spijt ons dat wij eerder een verkeerde beslissing hebben genomen. Wij begrijpen dat dit voor onrust heeft gezorgd. Wij maken het geld zo snel mogelijk naar u over.

Met vriendelijke groet,

UWV Bezwaar en Beroep`
                }
            }
        }
    },
    'WW Aanvraag': { // Default / Other
        agents: ['DossierAnalyst', 'LawDoctor', 'SystemSpecialist'],
        script: [
            { t: 0, source: 'Orchestrator', msg: "Standaard WW-aanvraag (J. Jansen). DossierAnalyst, voer de volledigheidscontrole uit." },
            { t: 1000, source: 'DossierAnalyst', thought: "OCR scan documenten...", msg: "Scan 3 documenten... Identiteitsbewijs: OK. Arbeidscontract: OK. Ontslagbrief... Wacht even." },
            { t: 2500, source: 'DossierAnalyst', thought: "Validatie handtekening...", msg: "Foutmelding: Pagina 2 van de ontslagbrief (ondertekening) ontbreekt in de upload." },
            { t: 4000, source: 'SystemSpecialist', thought: "Zoeken in archief...", msg: "Ik zoek in het digitaal archief naar een back-up... Geen resultaat. We hebben geen rechtsgeldige opzegging." },
            { t: 5500, source: 'LawDoctor', thought: "Wetsanalyse BW 7:669...", msg: "Conform Art. 7:669 BW is een schriftelijke opzegging vereist. Zonder p.2 is de aanvraag incompleet." },
            { t: 7000, source: 'Orchestrator', msg: "Duidelijk. We stellen de aanvraag buiten behandeling tenzij dit hersteld wordt. Communicator, start procedure Herstelverzuim." },
            { t: 8500, source: 'Communicator', msg: "Brief 'Herstel Verzuim' aangemaakt. Termijn: 2 weken. Wetsartikel 4:5 Awb vermeld." }
        ],
        finalData: {
            status: 'done',
            data: {
                documents: ['Aanvraagformulier', 'Arbeidscontract', 'Ontslagbrief (Incompleet)'],
                missingDocs: 'Ontslagbrief (Pagina 2)',
                extractedData: { name: 'J. Jansen', bsn: '123456789', date: '24-11-2024' },
                keyFindings: {
                    'Status': 'Incompleet',
                    'Ontbrekend': 'Pagina 2 (Ondertekening)',
                    'Wetsartikel': 'Art. 4:5 Awb',
                    'Actie': 'Herstelverzuim'
                },
                complianceIssue: 'Aanvraag Incompleet',
                historyCheck: '2018-2020 ontbreekt',
                summary: 'De aanvraag is incompleet. Er ontbreekt een essentieel document (ondertekende ontslagbrief). De procedure herstelverzuim wordt gestart.',
                rightsAndDuties: [
                    { text: 'Recht op herstel van verzuim', article: 'Art. 4:5 Awb' },
                    { text: 'Plicht tot aanleveren gegevens', article: 'Art. 4:2 Awb' }
                ],
                recommendation: 'Verzoek om aanvulling (Herstelverzuim) versturen.',
                legalReferences: [
                    { code: 'Awb 4:5', title: 'Herstelverzuim', description: 'Bestuursorgaan kan besluiten aanvraag niet te behandelen mits gelegenheid tot herstel is geboden.' }
                ],
                letterContent: {
                    subject: 'Wij missen informatie voor uw WW-aanvraag',
                    body: `Geachte heer/mevrouw Jansen,

U heeft een WW-uitkering aangevraagd. Wij kunnen uw aanvraag nog niet beoordelen omdat wij informatie missen.

**Wat hebben wij nodig?**
Wij hebben de volledige ontslagbrief nodig. U heeft pagina 1 geüpload, maar wij missen **pagina 2 met de handtekening**. Zonder handtekening is de brief niet geldig.

**Wat moet u doen?**
Upload de volledige brief uiterlijk **binnen 2 weken** na vandaag via de Werkmap op uwv.nl.

**Als u niet reageert**
Ontvangen wij de informatie niet op tijd? Dan kunnen wij uw aanvraag niet behandelen (Artikel 4:5 Algemene wet bestuursrecht). U krijgt dan geen uitkering.

Met vriendelijke groet,

UWV`
                }
            }
        }
    }
};

export const useSimulation = (initialCase) => {
    const [status, setStatus] = useState(AGENT_STEPS.IDLE);
    const [activeAgents, setActiveAgents] = useState([]);
    const [agentStates, setAgentStates] = useState({});
    const [logs, setLogs] = useState([]);
    const [caseData, setCaseData] = useState(initialCase);
    const timeouts = useRef([]);

    useEffect(() => {
        return () => timeouts.current.forEach(clearTimeout);
    }, []);

    useEffect(() => {
        setCaseData(initialCase);
        resetSimulation();
    }, [initialCase]);

    const addLog = (message, agent = 'Orchestrator') => {
        setLogs(prev => [...prev, { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), source: agent, message }]);
    };

    const updateAgentState = (agentId, newState) => {
        setAgentStates(prev => ({
            ...prev,
            [agentId]: { ...prev[agentId], ...newState }
        }));
    };

    const runScenario = async (scenarioName) => {
        const scenario = SCENARIOS[scenarioName] || SCENARIOS['WW Aanvraag'];

        // Init
        setStatus(AGENT_STEPS.ANALYZING);
        setActiveAgents(scenario.agents);
        scenario.agents.forEach(a => updateAgentState(a, { status: 'working' }));

        // Execute Script
        for (const step of scenario.script) {
            await new Promise(resolve => {
                const id = setTimeout(() => {
                    // 1. Show Thought (if any) BEFORE the message
                    if (step.thought && step.source !== 'Orchestrator') {
                        updateAgentState(step.source, { status: 'thinking', thought: step.thought });
                    }

                    // 2. Show Message (after a tiny delay to let the thought register, or immediately)
                    // Actually, let's show the thought, wait a bit, then show the message.
                    // But our loop is fixed time. Let's just set the state.

                    addLog(step.msg, step.source);

                    // Visual updates based on source
                    if (step.source !== 'Orchestrator' && step.source !== 'Communicator') {
                        // If we have a thought, keep 'thinking' state, otherwise 'working'
                        updateAgentState(step.source, { status: 'working', thought: step.thought || null });
                    }

                    resolve();
                }, step.t > 0 ? 1500 : 0);
                timeouts.current.push(id);
            });
        }

        // Wrap up
        setStatus(AGENT_STEPS.SYNTHESIZING);

        // Finalize Agents
        scenario.agents.forEach(a => updateAgentState(a, { status: 'completed', data: scenario.finalData.data, thought: null })); // Simplified for demo

        // Final Decision
        await new Promise(r => setTimeout(r, 1000));
        setStatus(AGENT_STEPS.REVIEW);
        addLog("Dossier gereed voor besluitvorming. Adviseur, controleer a.u.b.", "Orchestrator");

        updateAgentState('Communicator', {
            status: 'ready',
            data: {
                recipient: caseData.recipient,
                actionType: 'Besluit',
                message: "Zie conceptbesluit."
            }
        });
    };

    const startWorkflow = useCallback(() => {
        if (!caseData) return;
        setLogs([]);
        setAgentStates({});
        runScenario(caseData.type);
    }, [caseData]);

    const openReview = () => {
        setStatus(AGENT_STEPS.IN_REVIEW);
        addLog('Dossier geopend voor review.', 'System');
    };

    const approveCase = () => {
        setStatus(AGENT_STEPS.APPROVED);
        addLog('Zaak goedgekeurd en verwerkt.', 'System');
    };

    const selectCase = (newCase) => {
        setCaseData(newCase);
        resetSimulation();
    };

    const resetSimulation = () => {
        setStatus(AGENT_STEPS.IDLE);
        setLogs([]);
        setActiveAgents([]);
        setAgentStates({});
        timeouts.current.forEach(clearTimeout);
        timeouts.current = [];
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
