export const wiaRules = {
    id: "WIA_2024_V1",
    name: "Wet werk en inkomen naar arbeidsvermogen (WIA)",
    description: "Executable specification for WIA eligibility and benefit calculation.",
    version: "1.0.0",
    variables: [
        { id: "ziekte_duur_maanden", type: "number", label: "Ziekte Duur (Maanden)" },
        { id: "loonverlies_percentage", type: "number", label: "Loonverlies (%)" },
        { id: "dagloon", type: "currency", label: "Dagloon" },
        { id: "laatst_verdiende_loon", type: "currency", label: "Laatst Verdiende Loon" }
    ],
    rules: [
        {
            id: "R100",
            name: "Wachttijd Toets",
            description: "Heeft de werknemer de wachttijd van 104 weken doorlopen?",
            condition: "ziekte_duur_maanden >= 24",
            onTrue: "NEXT_RULE:R200",
            onFalse: "REJECT:Wachttijd niet voldaan"
        },
        {
            id: "R200",
            name: "Arbeidsongeschiktheid Drempel",
            description: "Is het loonverlies tenminste 35%?",
            condition: "loonverlies_percentage >= 35",
            onTrue: "NEXT_RULE:R300",
            onFalse: "REJECT:Minder dan 35% arbeidsongeschikt"
        },
        {
            id: "R300",
            name: "IVA vs WGA Toets",
            description: "Is het loonverlies tenminste 80% (Volledig)?",
            condition: "loonverlies_percentage >= 80",
            onTrue: "GRANT:IVA_UITKERING",
            onFalse: "GRANT:WGA_UITKERING"
        }
    ],
    calculations: {
        "IVA_UITKERING": {
            formula: "dagloon * 0.75",
            description: "75% van het dagloon"
        },
        "WGA_UITKERING": {
            formula: "dagloon * 0.70",
            description: "70% van het dagloon (eerste 2 maanden)"
        }
    }
};

export const wwRules = {
    id: "WW_2024_V1",
    name: "Werkloosheidswet (WW)",
    description: "Executable specification for WW eligibility.",
    version: "1.0.0",
    variables: [
        { id: "weken_gewerkt_26_36", type: "number", label: "Weken gewerkt (laatste 36)" },
        { id: "dagloon", type: "currency", label: "Dagloon" }
    ],
    rules: [
        {
            id: "WW100",
            name: "Wekeneis",
            description: "Heeft de aanvrager in 26 van de laatste 36 weken gewerkt?",
            condition: "weken_gewerkt_26_36 >= 26",
            onTrue: "GRANT:WW_UITKERING",
            onFalse: "REJECT:Niet voldaan aan wekeneis"
        }
    ],
    calculations: {
        "WW_UITKERING": {
            formula: "dagloon * 0.75",
            description: "75% van het dagloon (eerste 2 maanden)"
        }
    }
};

export const executeRules = (rules, data) => {
    let trace = [];
    let currentRuleId = rules.rules[0].id;
    let status = "RUNNING";
    let finalResult = null;

    while (status === "RUNNING") {
        const rule = rules.rules.find(r => r.id === currentRuleId);
        if (!rule) {
            status = "ERROR:RuleNotFound";
            break;
        }

        // Evaluate Condition (Safe Eval)
        // Note: In a real system, use a proper expression parser.
        // Here we do a simple replacement for the demo.
        let conditionStr = rule.condition;
        Object.keys(data).forEach(key => {
            conditionStr = conditionStr.replace(key, data[key]);
        });

        let result = false;
        try {
            // eslint-disable-next-line no-new-func
            result = new Function('return ' + conditionStr)();
        } catch (e) {
            console.error("Eval Error", e);
        }

        trace.push({
            step: trace.length + 1,
            ruleId: rule.id,
            ruleName: rule.name,
            condition: rule.condition,
            evaluated: conditionStr,
            result: result,
            timestamp: new Date().toISOString()
        });

        const action = result ? rule.onTrue : rule.onFalse;

        if (action.startsWith("NEXT_RULE:")) {
            currentRuleId = action.split(":")[1];
        } else if (action.startsWith("REJECT:")) {
            status = "REJECTED";
            finalResult = action.split(":")[1];
        } else if (action.startsWith("GRANT:")) {
            status = "GRANTED";
            const benefitType = action.split(":")[1];
            const calc = rules.calculations[benefitType];

            // Calculate Amount
            let amount = 0;
            if (calc) {
                let formulaStr = calc.formula;
                Object.keys(data).forEach(key => {
                    formulaStr = formulaStr.replace(key, data[key]);
                });
                try {
                    // eslint-disable-next-line no-new-func
                    amount = new Function('return ' + formulaStr)();
                } catch (e) { console.error(e); }
            }

            finalResult = {
                type: benefitType,
                amount: amount,
                description: calc ? calc.description : ""
            };
        }
    }

    return { status, finalResult, trace };
};

// Mock Data for Agent Panels
export const mockAgentData = {
    "WIA_CASE_123": {
        DossierAnalyst: {
            data: {
                documents: ["Aanvraagformulier WIA", "Medisch Verslag Arboarts", "Actueel Oordeel"],
                extractedData: { name: "J. de Vries", bsn: "123456789", date: "24-11-2024" }
            },
            status: "COMPLETED"
        },
        MedicalAgent: {
            data: {
                documents: ["Medisch Verslag", "FML Lijst"],
                extractedData: { name: "J. de Vries", diagnosis_code: "M79.7", limitations: "Fysiek zwaar werk" }
            },
            status: "COMPLETED"
        },
        SentimentAgent: {
            data: {
                documents: ["Email correspondentie", "Klachtbrief"],
                extractedData: { sentiment: "Gefrustreerd", urgency: "Hoog" }
            },
            status: "COMPLETED"
        },
        LawDoctor: {
            data: {
                complianceIssue: null,
                historyCheck: "28 jaar arbeidsverleden (Voldoende)",
                legalReferences: [
                    { code: "WIA Art. 5", title: "Wachttijd", description: "104 weken wachttijd doorlopen." },
                    { code: "WIA Art. 4", title: "Verzekerde", description: "Voldoet aan definitie verzekerde." }
                ],
                summary: "Cliënt heeft de wachttijd van 104 weken volledig doorlopen. Er is sprake van een structurele medische beperking (M79.7) waardoor het eigen werk niet meer verricht kan worden. Re-integratie inspanningen van werkgever zijn als voldoende beoordeeld.",
                rightsAndDuties: [
                    "Recht op WIA-uitkering (WGA) per 01-12-2024",
                    "Plicht tot doorgeven van wijzigingen in medische situatie",
                    "Plicht tot actieve sollicitatie naar passend werk",
                    "Recht op ondersteuning bij re-integratie"
                ],
                recommendation: "Toekennen WGA-uitkering. Mate van arbeidsongeschiktheid vastgesteld op 55-65%."
            },
            status: "COMPLETED"
        },
        LaborExpert: {
            data: {
                complianceIssue: null,
                historyCheck: "Functie: Bouwvakker",
                legalReferences: [
                    { code: "Schattingsbesluit", title: "CBBS", description: "3 functies geselecteerd." }
                ],
                summary: "Op basis van de FML zijn 3 passende functies geselecteerd: Productiemedewerker, Inpakker, Koerier. Het berekende loonverlies bedraagt 60%.",
                rightsAndDuties: [
                    "Recht op loonaanvulling bij werkhervatting",
                    "Plicht om passende arbeid te accepteren"
                ],
                recommendation: "Arbeidsongeschiktheidspercentage: 60%. Klasse 35-80%."
            },
            status: "COMPLETED"
        },
        LegalAgent: {
            data: {
                complianceIssue: "Bezwaar termijn overschreden",
                historyCheck: "N.v.t.",
                legalReferences: [
                    { code: "Awb 6:7", title: "Bezwaartermijn", description: "Termijn is 6 weken." }
                ],
                summary: "Het bezwaarschrift is 2 dagen na afloop van de termijn ontvangen. Er is geen verschoonbare reden aangevoerd voor deze overschrijding.",
                rightsAndDuties: [
                    "Recht op eerlijk proces",
                    "Plicht om tijdig bezwaar in te dienen"
                ],
                recommendation: "Bezwaar niet-ontvankelijk verklaren wegens termijnoverschrijding."
            },
            status: "COMPLETED"
        },
        Communicator: {
            data: {
                recipient: "J. de Vries",
                actionType: "Besluit",
                message: "Hierbij ontvangt u het besluit omtrent uw WIA-aanvraag. Op basis van de medische en arbeidskundige beoordeling is vastgesteld dat u voor 60% arbeidsongeschikt bent. U ontvangt een WGA-uitkering."
            },
            status: "REVIEW" // Waiting for advisor approval
        }
    }
};
