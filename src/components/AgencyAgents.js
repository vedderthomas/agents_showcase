
// Mock logic for multi-agency agents

// Mock logic for multi-agency agents

export const AgencyAgents = {
    UWV: {
        id: 'UWV',
        name: 'UWV',
        icon: '🏛️',
        color: '#0077FF',
        description: 'Uitvoeringsinstituut Werknemersverzekeringen',
        analyze: (story) => {
            const rights = [];
            const lowerStory = story.toLowerCase();

            if (lowerStory.includes('ontslagen') || lowerStory.includes('baan kwijt') || lowerStory.includes('werkloos')) {
                rights.push({
                    id: 'ww',
                    title: 'WW-uitkering',
                    description: 'U heeft mogelijk recht op een WW-uitkering als u verzekerd bent voor werkloosheid en minimaal 26 weken heeft gewerkt in de afgelopen 36 weken. De uitkering is de eerste 2 maanden 75% van uw dagloon, daarna 70%.',
                    amount: '75% / 70% dagloon',
                    frequency: 'per maand',
                    status: 'ready',
                    confidence: 0.95,
                    obligations: ['Inschrijven als werkzoekende (binnen 2 dagen)', 'Sollicitatieplicht (4x per 4 weken)', 'Taken werkmap invullen']
                });
            }

            if (lowerStory.includes('ziek') || lowerStory.includes('arbeidsongeschikt') || lowerStory.includes('burnout')) {
                rights.push({
                    id: 'zw',
                    title: 'Ziektewet-uitkering',
                    description: 'Als u ziek bent en geen werkgever heeft (bijv. uitzendkracht of tijdens WW), heeft u recht op Ziektewet. U ontvangt meestal 70% van uw dagloon.',
                    amount: '70% dagloon',
                    frequency: 'per week',
                    status: 'analyzing',
                    confidence: 0.85
                });
            }

            return new Promise(resolve => setTimeout(() => resolve(rights), 600));
        }
    },
    Belastingdienst: {
        id: 'Belastingdienst',
        name: 'Belastingdienst',
        icon: '💶',
        color: '#1D1D1B',
        description: 'Toeslagen en Belastingen',
        analyze: (story) => {
            const rights = [];
            const lowerStory = story.toLowerCase();

            if (lowerStory.includes('huur') || lowerStory.includes('inkomen gedaald') || lowerStory.includes('weinig geld') || lowerStory.includes('baan kwijt')) {
                rights.push({
                    id: 'huurtoeslag',
                    title: 'Huurtoeslag',
                    description: 'Bij een lager inkomen heeft u mogelijk recht op huurtoeslag. Uw huur mag niet hoger zijn dan €879,66 (2024) en uw vermogen niet hoger dan €36.952.',
                    amount: 'Max. €450,00',
                    frequency: 'per maand',
                    status: 'ready',
                    confidence: 0.90
                });

                rights.push({
                    id: 'zorgtoeslag',
                    title: 'Zorgtoeslag',
                    description: 'Tegemoetkoming in de kosten van uw zorgverzekering. Voor alleenstaanden is de inkomensgrens ca. €37.000 per jaar.',
                    amount: 'Max. €123,00',
                    frequency: 'per maand',
                    status: 'ready',
                    confidence: 0.98
                });
            }

            if (lowerStory.includes('kind') || lowerStory.includes('kinderen') || lowerStory.includes('gezin') || lowerStory.includes('zwanger')) {
                rights.push({
                    id: 'kgb',
                    title: 'Kindgebonden Budget',
                    description: 'Extra bijdrage naast de kinderbijslag. De hoogte hangt af van uw inkomen en het aantal kinderen. Alleenstaande ouders krijgen een extra kopje.',
                    amount: 'Inkomensafhankelijk',
                    frequency: 'per maand',
                    status: 'ready',
                    confidence: 0.92
                });
            }

            return new Promise(resolve => setTimeout(() => resolve(rights), 800));
        }
    },
    Gemeente: {
        id: 'Gemeente',
        name: 'Gemeente',
        icon: '🏛️',
        color: '#2ecc71',
        description: 'Lokale ondersteuning en Bijstand',
        analyze: (story) => {
            const rights = [];
            const lowerStory = story.toLowerCase();

            if (lowerStory.includes('geld op') || lowerStory.includes('geen inkomen') || lowerStory.includes('rekeningen') || lowerStory.includes('schuld') || lowerStory.includes('inkomen gedaald') || lowerStory.includes('minder verdienen')) {
                rights.push({
                    id: 'bijstand',
                    title: 'Participatiewet (Bijstand)',
                    description: 'Vangnet als u niet in uw eigen levensonderhoud kunt voorzien. Let op: vermogensgrens is €7.575 (alleenstaande). Kostendelersnorm kan van toepassing zijn.',
                    amount: 'Aanvullend tot sociaal minimum',
                    frequency: 'per maand',
                    status: 'pending_review',
                    confidence: 0.70
                });

                rights.push({
                    id: 'kwijtschelding',
                    title: 'Kwijtschelding Belastingen',
                    description: 'Mogelijk hoeft u gemeentelijke belastingen (afval, riool) en waterschapsbelasting niet te betalen bij een inkomen op bijstandsniveau.',
                    amount: 'Variabel',
                    frequency: 'eenmalig',
                    status: 'ready',
                    confidence: 0.88
                });

                if (lowerStory.includes('inkomen gedaald')) {
                    rights.push({
                        id: 'inkomens_toeslag',
                        title: 'Individuele Inkomenstoeslag',
                        description: 'Bent u langere tijd (3 jaar of langer) op een laag inkomen aangewezen? Dan heeft u mogelijk recht op deze jaarlijkse toeslag.',
                        amount: 'ca. €450,00',
                        frequency: 'per jaar',
                        status: 'analyzing',
                        confidence: 0.60
                    });
                }
            }

            if (lowerStory.includes('schuld') || lowerStory.includes('deurwaarder') || lowerStory.includes('achterstand') || lowerStory.includes('inkomen gedaald')) {
                rights.push({
                    id: 'schuldhulp',
                    title: 'Schuldhulpverlening',
                    description: 'De gemeente kan helpen bij problematische schulden of dreigende schulden door inkomensdaling via een minnelijk traject of saneringskrediet.',
                    amount: 'Hulpverlening',
                    frequency: 'traject',
                    status: 'ready',
                    confidence: 0.95
                });
            }

            return new Promise(resolve => setTimeout(() => resolve(rights), 700));
        }
    },
    SVB: {
        id: 'SVB',
        name: 'SVB',
        icon: '👨‍👩‍👧',
        color: '#673AB7',
        description: 'Sociale Verzekeringsbank',
        analyze: (story) => {
            const rights = [];
            const lowerStory = story.toLowerCase();

            if (lowerStory.includes('kind') || lowerStory.includes('baby') || lowerStory.includes('gezin') || lowerStory.includes('zwanger')) {
                rights.push({
                    id: 'kinderbijslag',
                    title: 'Kinderbijslag',
                    description: 'Voor kinderen van 0-5 jaar: €279,49. 6-11 jaar: €339,38. 12-17 jaar: €399,27 (bedragen per kwartaal, 2024).',
                    amount: '€279 - €399',
                    frequency: 'per kwartaal',
                    status: 'ready',
                    confidence: 0.99
                });
            }

            if (lowerStory.includes('pensioen') || lowerStory.includes('67') || lowerStory.includes('ouder')) {
                rights.push({
                    id: 'aow',
                    title: 'AOW-pensioen',
                    description: 'Basisinkomen vanaf uw AOW-leeftijd. Voor alleenstaanden is dit ca. €1.460 netto per maand (incl. vakantiegeld).',
                    amount: '€1.460,00',
                    frequency: 'per maand',
                    status: 'analyzing',
                    confidence: 0.90
                });
            }

            return new Promise(resolve => setTimeout(() => resolve(rights), 500));
        }
    },
    DUO: {
        id: 'DUO',
        name: 'DUO',
        icon: '🎓',
        color: '#FF9800',
        description: 'Dienst Uitvoering Onderwijs',
        analyze: (story) => {
            const rights = [];
            const lowerStory = story.toLowerCase();

            if (lowerStory.includes('studie') || lowerStory.includes('opleiding') || lowerStory.includes('omscholing') || lowerStory.includes('leren')) {
                rights.push({
                    id: 'levenlangleren',
                    title: 'Levenlanglerenkrediet',
                    description: 'Wilt u een opleiding volgen maar heeft u geen recht meer op reguliere studiefinanciering? U kunt tot uw 55e lenen voor collegegeld.',
                    amount: 'Krediet',
                    frequency: 'per maand',
                    status: 'ready',
                    confidence: 0.85
                });
            }

            return new Promise(resolve => setTimeout(() => resolve(rights), 400));
        }
    },
    CJIB: {
        id: 'CJIB',
        name: 'CJIB',
        icon: '⚖️',
        color: '#795548',
        description: 'Centraal Justitieel Incassobureau',
        analyze: (story) => {
            const rights = [];
            const lowerStory = story.toLowerCase();

            if (lowerStory.includes('schuld') || lowerStory.includes('boete') || lowerStory.includes('betalingsregeling')) {
                rights.push({
                    id: 'betalingsregeling',
                    title: 'Betalingsregeling CJIB',
                    description: 'Voor verkeersboetes kunt u vaak in termijnen betalen. Let op: voor strafrechtelijke boetes gelden strengere regels.',
                    amount: 'Op maat',
                    frequency: 'per maand',
                    status: 'pending_review',
                    confidence: 0.95
                });
            }

            return new Promise(resolve => setTimeout(() => resolve(rights), 300));
        }
    },
    CAK: {
        id: 'CAK',
        name: 'CAK',
        icon: '🏥',
        color: '#E91E63',
        description: 'Centraal Administratie Kantoor',
        analyze: (story) => {
            const rights = [];
            const lowerStory = story.toLowerCase();

            if (lowerStory.includes('zorg') || lowerStory.includes('hulp') || lowerStory.includes('wmo') || lowerStory.includes('verpleeghuis')) {
                rights.push({
                    id: 'eigen_bijdrage',
                    title: 'Eigen Bijdrage Wmo/Wlz',
                    description: 'Voor hulp vanuit de Wmo betaalt u een abonnementstarief van max. €19,00 per maand. Voor Wlz is dit inkomensafhankelijk.',
                    amount: '€19,00 / variabel',
                    frequency: 'per maand',
                    status: 'analyzing',
                    confidence: 0.80
                });
            }

            return new Promise(resolve => setTimeout(() => resolve(rights), 400));
        }
    }
};
