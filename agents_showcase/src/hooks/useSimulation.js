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

// Professional Scenarios with Deep Collaboration
const SCENARIOS = {
    'WIA Beoordeling': {
        agents: ['Verzekeringsarts', 'Arbeidsdeskundige', 'Systeemspecialist'],
        script: [
            { t: 0, source: 'Regisseur', msg: "Team, nieuwe WIA-aanvraag (S. de Vries). Doel: Beoordelen arbeidsongeschiktheid. Verzekeringsarts, wat is de medische status?" },
            { t: 1500, source: 'Verzekeringsarts', thought: "Analyseren RIV & Diagnose...", msg: "Dossier geanalyseerd. Diagnose M79.7 (Fibromyalgie). Ik zie duidelijke beperkingen op tilkracht (>10kg) en statische houdingen. Systeemspecialist, wat is het arbeidsverleden?" },
            { t: 3500, source: 'Systeemspecialist', thought: "Suwinet & Polis check...", msg: "Even kijken in Suwinet... Ja, geverifieerd: 15 jaar als 'Bouwmedewerker'. Let op: dit is fysiek zwaar werk (SBC-code 451020)." },
            { t: 5500, source: 'Verzekeringsarts', thought: "Belastbaarheid wegen...", msg: "Duidelijk. Gezien de til-beperking (>10kg) is terugkeer in de maatmanfunctie 'Bouwmedewerker' uitgesloten. Arbeidsdeskundige, zoek passende alternatieven." },
            { t: 7500, source: 'Arbeidsdeskundige', thought: "CBBS Matching...", msg: "Ik zoek in het CBBS... Bouwmedewerker vervalt inderdaad. Ik heb 3 lichte functies gevonden die wél passen: 1. Assemblage, 2. Parkeerbeheer, 3. Koerier (Licht)." },
            { t: 9500, source: 'Arbeidsdeskundige', thought: "Loonwaarde berekenen...", msg: "Met deze functies is de restverdiencapaciteit €1.287. Dat is een verlies van 60,4% t.o.v. het oude loon (€3.250)." },
            { t: 11500, source: 'Regisseur', msg: "Helder. Conclusie: WGA 35-80. Communicatie, informeer de cliënt met de juiste toonzetting en uitleg van de berekening." },
            { t: 13000, source: 'Communicatie', msg: "Begrepen. Ik stel een heldere beschikking op waarin we uitleggen dat 60,4% arbeidsongeschiktheid leidt tot een WGA-uitkering." }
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
        agents: ['Gedragsdeskundige', 'Jurist', 'Systeemspecialist'],
        script: [
            { t: 0, source: 'Regisseur', msg: "Bezwaar binnengekomen (K. Yilmaz). Hij is het niet eens met de afwijzing WW. Gedragsdeskundige, wat is de emotionele staat?" },
            { t: 1500, source: 'Gedragsdeskundige', thought: "NLP Sentiment Analyse...", msg: "Oei, score 0.89 (Zeer Hoog). De toon is wanhopig en boos. Kernwoorden: 'huisuitzetting', 'onrecht', 'failliet'. Dit heeft hoge prioriteit." },
            { t: 3500, source: 'Regisseur', msg: "Oké, zorgvuldigheid is geboden. Jurist, bekijk de gronden opnieuw. Hebben we iets gemist?" },
            { t: 5000, source: 'Jurist', thought: "Jurisprudentie checken...", msg: "Ik lees het bezwaar... Hij claimt 'verschoonbare werkloosheid' vanwege faillissement. Systeemspecialist, zit dat bewijs in het dossier?" },
            { t: 7000, source: 'Systeemspecialist', thought: "Deep Search in Archief...", msg: "Moment, ik zoek in de historie... Nee, in het originele dossier ontbrak het. Maar wacht! Hij heeft nu een bijlage 'Faillissementsverslag' meegestuurd." },
            { t: 9000, source: 'Jurist', thought: "Juridische weging...", msg: "Aha! Dat is een novum (nieuw feit). Als de werkgever failliet is, is het ontslag hem niet verwijtbaar. We moeten het besluit herzien." },
            { t: 11000, source: 'Regisseur', msg: "Goede vangst team. We draaien het besluit terug. Communicatie, stuur excuses en ken de WW met terugwerkende kracht toe." },
            { t: 12500, source: 'Communicatie', msg: "In orde. Ik stel een empathische brief op: 'Bezwaar gegrond', excuses voor de verwarring en directe nabetaling." }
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
        agents: ['Dossieranalist', 'Jurist', 'Systeemspecialist'],
        script: [
            { t: 0, source: 'Regisseur', msg: "Standaard WW-aanvraag (J. Jansen). Dossieranalist, voer de volledigheidscontrole uit." },
            { t: 1500, source: 'Dossieranalist', thought: "OCR Scan Documenten...", msg: "Ik scan de 3 geüploade documenten... Identiteitsbewijs: OK. Arbeidscontract: OK. Maar de ontslagbrief... Jurist, kijk even mee naar pagina 2." },
            { t: 3500, source: 'Jurist', thought: "Wetsanalyse BW 7:669...", msg: "Ik zie het. Pagina 2 ontbreekt. Daar hoort de handtekening te staan. Conform Art 7:669 BW is een schriftelijke, ondertekende opzegging vereist." },
            { t: 5500, source: 'Systeemspecialist', thought: "Archief check...", msg: "Ik check voor de zekerheid het digitaal archief... Nee, geen eerdere versie gevonden. We hebben geen rechtsgeldige opzegging." },
            { t: 7500, source: 'Dossieranalist', thought: "Validatie afronden...", msg: "Conclusie: De aanvraag is incompleet. We kunnen de rechtmatigheid niet vaststellen zonder die handtekening." },
            { t: 9000, source: 'Regisseur', msg: "Helder. We stellen de aanvraag buiten behandeling. Communicatie, start de procedure 'Herstel Verzuim'." },
            { t: 10500, source: 'Communicatie', msg: "Ik stuur direct een bericht via de Werkmap. Hij krijgt wettelijk 2 weken de tijd om het aan te vullen (Art. 4:5 Awb)." }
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

    const addLog = (message, agent = 'Regisseur') => {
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
                    if (step.thought && step.source !== 'Regisseur') {
                        updateAgentState(step.source, { status: 'thinking', thought: step.thought });
                    }

                    // 2. Show Message (after a tiny delay to let the thought register, or immediately)
                    // Actually, let's show the thought, wait a bit, then show the message.
                    // But our loop is fixed time. Let's just set the state.

                    addLog(step.msg, step.source);

                    // Visual updates based on source
                    if (step.source !== 'Regisseur' && step.source !== 'Communicatie') {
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
        addLog("Dossier gereed voor besluitvorming. Adviseur, controleer a.u.b.", "Regisseur");

        updateAgentState('Communicatie', {
            status: 'ready',
            data: {
                recipient: caseData.recipient,
                actionType: 'Besluit',
                message: "Zie conceptbesluit.",
                letterContent: scenario.finalData.data.letterContent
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
