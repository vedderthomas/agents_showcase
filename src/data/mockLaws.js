export const mockLaws = {
    nodes: [
        // Root Laws
        { id: 'WW', label: 'Werkloosheidswet', type: 'law', radius: 40 },
        { id: 'WIA', label: 'Wet WIA', type: 'law', radius: 40 },
        { id: 'WAZO', label: 'Wet Arbeid en Zorg', type: 'law', radius: 40 },
        { id: 'BW', label: 'Burgerlijk Wetboek', type: 'law', radius: 35 },

        // WW Chapters/Articles
        { id: 'WW_H1', label: 'Hoofdstuk 1: Definities', type: 'chapter', parent: 'WW' },
        { id: 'WW_H2', label: 'Hoofdstuk 2: Recht op uitkering', type: 'chapter', parent: 'WW' },
        { id: 'WW_Art16', label: 'Art 16: Werkloosheid', type: 'article', parent: 'WW_H2' },
        { id: 'WW_Art17', label: 'Art 17: Wekeneis', type: 'article', parent: 'WW_H2' },
        { id: 'WW_Art24', label: 'Art 24: Verplichtingen', type: 'article', parent: 'WW_H2' },

        // WIA Chapters/Articles
        { id: 'WIA_H2', label: 'Hoofdstuk 2: Wachttijd', type: 'chapter', parent: 'WIA' },
        { id: 'WIA_Art4', label: 'Art 4: Volledig en duurzaam', type: 'article', parent: 'WIA_H2' },
        { id: 'WIA_Art5', label: 'Art 5: Gedeeltelijk', type: 'article', parent: 'WIA_H2' },

        // WAZO Chapters/Articles
        { id: 'WAZO_H3', label: 'Hoofdstuk 3: Zwangerschap', type: 'chapter', parent: 'WAZO' },
        { id: 'WAZO_Art3_1', label: 'Art 3:1: Recht op verlof', type: 'article', parent: 'WAZO_H3' },
        { id: 'WAZO_Art3_2', label: 'Art 3:2: Duur van verlof', type: 'article', parent: 'WAZO_H3' }
    ],
    links: [
        { source: 'WW', target: 'WW_H1' },
        { source: 'WW', target: 'WW_H2' },
        { source: 'WW_H2', target: 'WW_Art16' },
        { source: 'WW_H2', target: 'WW_Art17' },
        { source: 'WW_H2', target: 'WW_Art24' },

        { source: 'WIA', target: 'WIA_H2' },
        { source: 'WIA_H2', target: 'WIA_Art4' },
        { source: 'WIA_H2', target: 'WIA_Art5' },

        { source: 'WAZO', target: 'WAZO_H3' },
        { source: 'WAZO_H3', target: 'WAZO_Art3_1' },
        { source: 'WAZO_H3', target: 'WAZO_Art3_2' },

        // Cross references
        { source: 'WW_Art16', target: 'BW' } // Reference to dismissal law
    ]
};

export const getRelevantLaws = (caseType) => {
    switch (caseType) {
        case 'WW Aanvraag':
            return ['WW', 'WW_H2', 'WW_Art16', 'WW_Art17', 'WW_Art24'];
        case 'WIA Beoordeling':
            return ['WIA', 'WIA_H2', 'WIA_Art4', 'WIA_Art5'];
        case 'WAZO Verlof':
        case 'Wazo Aanvraag':
            return ['WAZO', 'WAZO_H3', 'WAZO_Art3_1', 'WAZO_Art3_2'];
        default:
            return [];
    }
};
