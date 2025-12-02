export const AgencyAgents = {
    orchestrator: {
        name: "Orchestrator",
        role: "Coordinator",
        analyze: async (text) => {
            const steps = [];
            steps.push("Analyseren van input: '" + text + "'");

            const triggers = [];
            const t = text.toLowerCase();

            // Scenario 1: Werk & Inkomen
            if (t.includes("ontslag") || t.includes("werk") || t.includes("baan") || t.includes("zzp")) {
                triggers.push("uwv");
                steps.push("Detectie: Werk/Inkomen -> Activeer UWV Agent");
            }

            // Scenario 2: Financiën & Toeslagen
            if (t.includes("inkomen") || t.includes("geld") || t.includes("toeslag") || t.includes("zwanger") || t.includes("kind")) {
                triggers.push("belastingdienst");
                steps.push("Detectie: Financiële impact -> Activeer Belastingdienst Agent");
            }

            // Scenario 3: Lokaal & Schulden
            if (t.includes("schuld") || t.includes("woning") || t.includes("bijstand") || t.includes("hypotheek")) {
                triggers.push("gemeente");
                steps.push("Detectie: Sociale voorzieningen -> Activeer Gemeente Agent");
            }

            // Scenario 4: Pensioen & Familie
            if (t.includes("pensioen") || t.includes("aow") || t.includes("kind") || t.includes("zwanger")) {
                triggers.push("svb");
                steps.push("Detectie: Sociale Verzekeringen -> Activeer SVB Agent");
            }

            return { triggers: [...new Set(triggers)], steps }; // Deduplicate triggers
        }
    },
    uwv: {
        name: "UWV",
        role: "Werk & Inkomen",
        analyze: async (text) => {
            const t = text.toLowerCase();
            const res = [];

            if (t.includes("ontslag") || t.includes("werk") || t.includes("baan")) {
                res.push({ id: 'ww', title: 'WW-uitkering', description: 'U heeft recht op een werkloosheidsuitkering (70-75% dagloon).', amount: '€ 2.100 p/m', confidence: 0.95 });
            }
            if ((t.includes("zwanger") || t.includes("baby")) && t.includes("zzp")) {
                res.push({ id: 'zez', title: 'ZEZ-uitkering', description: 'Als zelfstandige heeft u recht op een zwangerschapsuitkering.', amount: '€ 1.800 p/m', confidence: 0.98 });
            }

            return res;
        }
    },
    belastingdienst: {
        name: "Belastingdienst",
        role: "Toeslagen",
        analyze: async (text) => {
            const t = text.toLowerCase();
            const res = [];

            if (t.includes("inkomen") || t.includes("ontslag") || t.includes("geld") || t.includes("zzp")) {
                res.push({ id: 'zorgtoeslag', title: 'Zorgtoeslag', description: 'Door inkomenswijziging heeft u recht op (meer) zorgtoeslag.', amount: '€ 123 p/m', confidence: 0.90 });
            }
            if (t.includes("zwanger") || t.includes("kind")) {
                res.push({ id: 'kgb', title: 'Kindgebonden Budget', description: 'Extra ondersteuning voor ouders (inkomensafhankelijk).', amount: '€ 350 p/m', confidence: 0.85 });
            }

            return res;
        }
    },
    gemeente: {
        name: "Gemeente",
        role: "WMO & Bijstand",
        analyze: async (text) => {
            const t = text.toLowerCase();
            const res = [];

            if (t.includes("schuld") || t.includes("hypotheek") || t.includes("betalen")) {
                res.push({ id: 'schuldhulp', title: 'Schuldhulpverlening', description: 'Traject voor het saneren of stabiliseren van schulden.', amount: 'Traject', confidence: 0.95 });
                res.push({ id: 'woonkosten', title: 'Woonkostentoeslag', description: 'Tijdelijke bijdrage in woonlasten bij sterke inkomensdaling.', amount: '€ 400 p/m', confidence: 0.80 });
            }

            return res;
        }
    },
    svb: {
        name: "SVB",
        role: "Volksverzekeringen",
        analyze: async (text) => {
            const t = text.toLowerCase();
            const res = [];

            if (t.includes("pensioen") || t.includes("aow")) {
                res.push({ id: 'aow', title: 'AOW Pensioen', description: 'Basisinkomen voor ouderen.', amount: '€ 1.400 p/m', confidence: 0.99 });
            }
            if (t.includes("zwanger") || t.includes("kind")) {
                res.push({ id: 'kinderbijslag', title: 'Kinderbijslag', description: 'Kwartaalbedrag voor kosten van kinderen.', amount: '€ 260 p/kw', confidence: 0.99 });
            }

            return res;
        }
    }
};
