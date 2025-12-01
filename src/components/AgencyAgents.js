
// Mock logic for multi-agency agents

// Mock logic for multi-agency agents

export const AgencyAgents = {
    UWV: {
        id: 'UWV',
        name: 'UWV',
        icon: '🏢',
        color: '#0077FF',
        description: 'Uitvoeringsinstituut Werknemersverzekeringen',
        analyze: (story) => {
            const rights = [];
            const lowerStory = story.toLowerCase();

            if (lowerStory.includes('ontslagen') || lowerStory.includes('baan kwijt') || lowerStory.includes('werkloos')) {
                rights.push({
                    id: 'ww',
                    title: 'WW-uitkering',
                    description: 'Tijdelijk inkomen bij werkloosheid.',
                    amount: '€1.750,00',
                    frequency: 'per maand',
                    status: 'ready',
                    confidence: 0.95
                });
            }

            if (lowerStory.includes('ziek') || lowerStory.includes('arbeidsongeschikt')) {
                rights.push({
                    id: 'zw',
                    title: 'Ziektewet-uitkering',
                    description: 'Inkomen bij ziekte zonder werkgever.',
                    amount: '€1.600,00',
                    frequency: 'per maand',
                    status: 'analyzing',
                    confidence: 0.85
                });
            }

            return new Promise(resolve => setTimeout(() => resolve(rights), 100));
        }
    },
    Belastingdienst: {
        id: 'Belastingdienst',
        name: 'Belastingdienst',
        icon: '💶',
        color: '#1D1D1B', // Official dark blue/black
        description: 'Toeslagen en Belastingen',
        analyze: (story) => {
            const rights = [];
            const lowerStory = story.toLowerCase();

            // Almost always check for toeslagen in distress situations
            if (lowerStory.includes('huur') || lowerStory.includes('inkomen gedaald') || lowerStory.includes('weinig geld')) {
                rights.push({
                    id: 'huurtoeslag',
                    title: 'Huurtoeslag',
                    description: 'Bijdrage in de huurkosten.',
                    amount: '€380,00',
                    frequency: 'per maand',
                    status: 'ready',
                    confidence: 0.90
                });

                rights.push({
                    id: 'zorgtoeslag',
                    title: 'Zorgtoeslag',
                    description: 'Bijdrage in de zorgverzekering.',
                    amount: '€123,00',
                    frequency: 'per maand',
                    status: 'ready',
                    confidence: 0.98
                });
            }

            if (lowerStory.includes('kind') || lowerStory.includes('kinderen') || lowerStory.includes('gezin')) {
                rights.push({
                    id: 'kgb',
                    title: 'Kindgebonden Budget',
                    description: 'Bijdrage voor kosten van kinderen.',
                    amount: '€450,00',
                    frequency: 'per maand',
                    status: 'ready',
                    confidence: 0.92
                });
            }

            return new Promise(resolve => setTimeout(() => resolve(rights), 100)); // Takes a bit longer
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

            if (lowerStory.includes('geld op') || lowerStory.includes('geen inkomen') || lowerStory.includes('rekeningen')) {
                rights.push({
                    id: 'bijstand',
                    title: 'Bijstandsuitkering',
                    description: 'Ondersteuning voor levensonderhoud.',
                    amount: 'Aanvullend',
                    frequency: 'indien nodig',
                    status: 'pending_review',
                    confidence: 0.70
                });

                rights.push({
                    id: 'kwijtschelding',
                    title: 'Kwijtschelding Belastingen',
                    description: 'Vrijstelling gemeentelijke belastingen.',
                    amount: '€450,00',
                    frequency: 'eenmalig',
                    status: 'ready',
                    confidence: 0.88
                });
            }

            return new Promise(resolve => setTimeout(() => resolve(rights), 100));
        }
    },
    SVB: {
        id: 'SVB',
        name: 'SVB',
        icon: '👨‍👩‍👧',
        color: '#673AB7', // Deep Purple
        description: 'Sociale Verzekeringsbank',
        analyze: (story) => {
            const rights = [];
            const lowerStory = story.toLowerCase();

            if (lowerStory.includes('kind') || lowerStory.includes('baby') || lowerStory.includes('gezin')) {
                rights.push({
                    id: 'kinderbijslag',
                    title: 'Kinderbijslag',
                    description: 'Bijdrage voor de kosten van kinderen.',
                    amount: '€269,00',
                    frequency: 'per kwartaal',
                    status: 'ready',
                    confidence: 0.99
                });
            }

            if (lowerStory.includes('pensioen') || lowerStory.includes('67') || lowerStory.includes('ouder')) {
                rights.push({
                    id: 'aow',
                    title: 'AOW-pensioen',
                    description: 'Basisinkomen voor ouderen.',
                    amount: '€1.350,00',
                    frequency: 'per maand',
                    status: 'analyzing',
                    confidence: 0.90
                });
            }

            return new Promise(resolve => setTimeout(() => resolve(rights), 100));
        }
    },
    DUO: {
        id: 'DUO',
        name: 'DUO',
        icon: '🎓',
        color: '#FF9800', // Orange
        description: 'Dienst Uitvoering Onderwijs',
        analyze: (story) => {
            const rights = [];
            const lowerStory = story.toLowerCase();

            if (lowerStory.includes('studie') || lowerStory.includes('opleiding') || lowerStory.includes('omscholing') || lowerStory.includes('leren')) {
                rights.push({
                    id: 'levenlangleren',
                    title: 'STAP-budget / Levenlangleren',
                    description: 'Budget voor omscholing en cursussen.',
                    amount: '€1.000,00',
                    frequency: 'per jaar',
                    status: 'ready',
                    confidence: 0.85
                });
            }

            return new Promise(resolve => setTimeout(() => resolve(rights), 100));
        }
    },
    CJIB: {
        id: 'CJIB',
        name: 'CJIB',
        icon: '⚖️',
        color: '#795548', // Brown
        description: 'Centraal Justitieel Incassobureau',
        analyze: (story) => {
            const rights = [];
            const lowerStory = story.toLowerCase();

            if (lowerStory.includes('schuld') || lowerStory.includes('boete') || lowerStory.includes('betalingsregeling')) {
                rights.push({
                    id: 'betalingsregeling',
                    title: 'Betalingsregeling',
                    description: 'Persoonlijke regeling voor openstaande boetes.',
                    amount: 'Variabel',
                    frequency: 'per maand',
                    status: 'pending_review',
                    confidence: 0.95
                });
            }

            return new Promise(resolve => setTimeout(() => resolve(rights), 100));
        }
    },
    CAK: {
        id: 'CAK',
        name: 'CAK',
        icon: '🏥',
        color: '#E91E63', // Pink
        description: 'Centraal Administratie Kantoor',
        analyze: (story) => {
            const rights = [];
            const lowerStory = story.toLowerCase();

            if (lowerStory.includes('zorg') || lowerStory.includes('hulp') || lowerStory.includes('wmo')) {
                rights.push({
                    id: 'eigen_bijdrage',
                    title: 'Herberekening Eigen Bijdrage',
                    description: 'Check op verlaging eigen bijdrage Wmo/Wlz.',
                    amount: '€19,00',
                    frequency: 'per maand',
                    status: 'analyzing',
                    confidence: 0.80
                });
            }

            return new Promise(resolve => setTimeout(() => resolve(rights), 100));
        }
    }
};
