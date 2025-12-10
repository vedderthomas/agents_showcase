export const agentInsights = {
    // WW Agents
    'DossierAnalyst': {
        role: 'Dossier Analist',
        task: 'Analyseren van aangeleverde documenten en controleren op volledigheid.',
        analysis: ['Scan aanvraagformulier', 'Validatie ID-bewijs', 'Extractie loongegevens', 'Controle ontslagbrief'],
        outputs: ['Samenvatting dossier', 'Lijst met ontbrekende stukken', 'Gevalideerde persoonsgegevens']
    },
    'LawDoctor': {
        role: 'Wet & Regelgeving Expert',
        task: 'Toetsen van de feiten aan de actuele wet- en regelgeving (WW).',
        analysis: ['Toetsing Wekeneis (Art 17)', 'Toetsing Jareneis (Art 15)', 'Controle uitsluitingsgronden', 'Berekening dagloon'],
        outputs: ['Juridisch advies', 'Rechtmatigheidscheck', 'Wetsartikelen referentie']
    },

    // WIA Agents
    'MedicalAgent': {
        role: 'Medisch Adviseur',
        task: 'Beoordelen van de medische situatie en stabiliteit van de cliënt.',
        analysis: ['Analyse medisch dossier', 'Beoordeling FML', 'Toetsing Poortwachter', 'Prognose herstel'],
        outputs: ['Medisch oordeel', 'Belastbaarheidsprofiel', 'Duurzaamheidsadvies']
    },
    'LaborExpert': {
        role: 'Arbeidsdeskundige',
        task: 'Vaststellen van de verdiencapaciteit en arbeidsongeschiktheidspercentage.',
        analysis: ['Matchen FML met CBBS', 'Selectie functies', 'Loonwaarde berekening', 'Schatting WIA-klasse'],
        outputs: ['Arbeidsongeschiktheidspercentage', 'Functieduiding', 'WGA/IVA advies']
    },

    // Bezwaar Agents
    'SentimentAgent': {
        role: 'Sentiment Analist',
        task: 'Analyseren van de emotionele toestand en urgentie in communicatie.',
        analysis: ['Toonanalyse bezwaarschrift', 'Urgentie detectie', 'Escalatie risico', 'Emotie classificatie'],
        outputs: ['Sentiment score', 'Communicatie-advies', 'Escalatie-flag']
    },
    'LegalAgent': {
        role: 'Juridisch Specialist Bezwaar',
        task: 'Inhoudelijke heroverweging van het bestreden besluit.',
        analysis: ['Toetsing bezwaargronden', 'Jurisprudentie onderzoek', 'Controle zorgvuldigheid', 'Hoorplicht check'],
        outputs: ['Beslissing op bezwaar', 'Juridische onderbouwing', 'Procesadvies']
    },

    // Shared Agents
    'SystemSpecialist': {
        role: 'Systeem Specialist',
        task: 'Raadplegen en synchroniseren van externe bronnen (Suwinet, BRP).',
        analysis: ['Suwinet uitvraag', 'BRP verificatie', 'Polisadministratie check', 'Historie opbouw'],
        outputs: ['Arbeidsverleden', 'Verzekeringsstatus', 'Inkomenshistorie']
    },
    'Communicator': {
        role: 'Communicatie Expert',
        task: 'Opstellen van begrijpelijke en empathische correspondentie.',
        analysis: ['Template selectie', 'B1-taalniveau check', 'Toon aanpassing', 'Samenvatting besluit'],
        outputs: ['Concept brief', 'E-mail notificatie', 'MijnUWV bericht']
    }
};
