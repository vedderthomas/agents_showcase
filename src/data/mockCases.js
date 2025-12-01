export const mockCases = [
  {
    id: 'WW-2023-8492',
    type: 'WW Aanvraag',
    applicant: {
      name: 'Johan de Vries',
      bsn: '123456789',
      age: 45,
      profession: 'Logistiek Medewerker'
    },
    status: 'New',
    priority: 'High',
    dateReceived: '2023-11-24',
    documents: [
      { id: 1, name: 'Aanvraagformulier.pdf', type: 'Form', status: 'Verified' },
      { id: 2, name: 'Loonstrook_Okt.pdf', type: 'Income', status: 'Verified' },
      { id: 3, name: 'Arbeidscontract_Oud.pdf', type: 'Contract', status: 'Verified' },
      { id: 4, name: 'Ontslagbrief.pdf', type: 'Termination', status: 'Pending' }
    ],
    history: {
      employmentYears: 15,
      lastEmployer: 'Transport BV',
      gapDetected: true,
      gapDetails: 'Missing data for period 2018-2019'
    },
    checks: [
      { label: 'Weken-eis', status: 'success', value: 'Voldoet (36/36 weken)', summary: 'De aanvrager heeft in de afgelopen 36 weken ten minste 26 weken gewerkt.' },
      { label: 'Jaren-eis', status: 'success', value: 'Voldoet (15 jaren)', summary: 'Voldoende arbeidsverleden opgebouwd voor basisuitkering + verlenging.' },
      { label: 'Continuïteit', status: 'warning', value: 'Onderbreking gevonden', summary: 'Er is een onverklaard gat in het arbeidsverleden in 2018-2019. Dit vereist handmatige controle.' }
    ],
    extractedData: [
      { label: 'Maandloon', value: '€ 2.450,00', source: 'Loonstrook_Okt.pdf', confidence: 0.98 },
      { label: 'Datum uitdienst', value: '31-10-2023', source: 'Ontslagbrief.pdf', confidence: 0.95 },
      { label: 'Reden ontslag', value: 'Bedrijfseconomisch', source: 'Ontslagbrief.pdf', confidence: 0.88 }
    ],
    agentNotes: [],
    decisionLogic: {
      facts: ['Gat in arbeidsverleden (2018-2019)', 'Ontslag wegens reorganisatie', 'Voldoet aan wekeneis'],
      rules: ['WW Art. 17b: Uitsluitingsgronden', 'WW Art. 24: Sollicitatieplicht'],
      conclusion: 'Recht op WW in basis aanwezig, maar periode 2018 vereist opheldering.',
      advice: 'Vraag aanvullende informatie op bij aanvrager.'
    }
  },
  {
    id: 'WIA-2023-1102',
    type: 'WIA Beoordeling',
    applicant: {
      name: 'Sarah Jansen',
      bsn: '987654321',
      age: 38,
      profession: 'Verpleegkundige'
    },
    status: 'New',
    priority: 'Critical',
    dateReceived: '2023-11-23',
    documents: [
      { id: 5, name: 'Medisch_Dossier.pdf', type: 'Medical', status: 'Verified' },
      { id: 6, name: 'FML_Lijst.pdf', type: 'Medical', status: 'Verified' },
      { id: 7, name: 'Reintegratie_Verslag.pdf', type: 'Report', status: 'Verified' }
    ],
    history: {
      sickLeaveMonths: 24,
      reintegrationEfforts: 'Sufficient',
      medicalStatus: 'Stable'
    },
    checks: [
      { label: 'Wachttijd', status: 'success', value: 'Voltooid (104 weken)', summary: 'De verplichte wachttijd van 104 weken ziekte is doorlopen.' },
      { label: 'Re-integratie', status: 'success', value: 'Voldoende inspanning', summary: 'Werkgever en werknemer hebben voldoende re-integratie inspanningen verricht volgens de Poortwachter toets.' },
      { label: 'Verdiencapaciteit', status: 'warning', value: 'Nog vast te stellen', summary: 'De restverdiencapaciteit moet nog definitief worden berekend door de arbeidsdeskundige.' }
    ],
    extractedData: [
      { label: 'Eerste ziektedag', value: '23-11-2021', source: 'Medisch_Dossier.pdf', confidence: 0.99 },
      { label: 'Urenbeperking', value: 'Max 20u/week', source: 'FML_Lijst.pdf', confidence: 0.92 },
      { label: 'Prognose', value: 'Duurzaam', source: 'Medisch_Dossier.pdf', confidence: 0.85 }
    ],
    agentNotes: [],
    decisionLogic: {
      facts: ['104 weken wachttijd volbracht', 'Medische situatie stabiel', 'Verdiencapaciteit gereduceerd met 45%'],
      rules: ['Wet WIA Art. 5: WGA-drempel', 'Schattingsbesluit'],
      conclusion: 'Mate van arbeidsongeschiktheid 35-80%. Recht op WGA.',
      advice: 'Ken WGA-uitkering toe en stuur beschikking.'
    }
  },
  {
    id: 'BEZ-2023-4401',
    type: 'Bezwaar WW',
    applicant: {
      name: 'Mehmet Yilmaz',
      bsn: '567890123',
      age: 29,
      profession: 'ZZP Bouw'
    },
    status: 'New',
    priority: 'Medium',
    dateReceived: '2023-11-24',
    documents: [
      { id: 8, name: 'Bezwaarschrift.pdf', type: 'Legal', status: 'Verified' },
      { id: 9, name: 'Afwijzingsbrief.pdf', type: 'Correspondence', status: 'Verified' }
    ],
    history: {
      sentiment: 'Negative', // Angry/Desperate
      legalGrounds: 'Disputed employment status'
    },
    checks: [
      { label: 'Tijdigheid', status: 'success', value: 'Binnen termijn (4 weken)', summary: 'Het bezwaarschrift is binnen de wettelijke termijn van 6 weken ontvangen.' },
      { label: 'Gronden', status: 'warning', value: 'Complexe beoordeling', summary: 'Bezwaar richt zich op de kwalificatie van de arbeidsrelatie (ZZP vs dienstverband). Jurisprudentie onderzoek nodig.' },
      { label: 'Sentiment', status: 'error', value: 'Negatief', summary: 'De toon van de brief is emotioneel geladen. Prioriteit geven aan persoonlijk contact.' }
    ],
    extractedData: [
      { label: 'Bezwaargrond', value: 'Fictief dienstverband', source: 'Bezwaarschrift.pdf', confidence: 0.90 },
      { label: 'Datum besluit', value: '01-11-2023', source: 'Afwijzingsbrief.pdf', confidence: 0.99 },
      { label: 'Emotie', value: 'Boosheid/Frustratie', source: 'Sentiment Analysis', confidence: 0.82 }
    ],
    agentNotes: [],
    decisionLogic: {
      facts: ['Bezwaar tijdig ingediend', 'Sentiment score: Negatief (8/10)', 'Juridische grond: Fictieve opzegtermijn'],
      rules: ['Awb 7:1: Hoorplicht', 'WW Art. 16: Opzegtermijn'],
      conclusion: 'Bezwaar is ontvankelijk. Inhoudelijke heroverweging noodzakelijk.',
      advice: 'Stuur ontvangstbevestiging en plan hoorzitting.'
    }
  }
];

export const generateRandomCase = () => {
  const types = ['WW Aanvraag', 'WIA Beoordeling', 'Bezwaar WW'];
  const names = ['Emma Bakker', 'Lucas Visser', 'Sophie Smit', 'Daan Mulder'];
  const type = types[Math.floor(Math.random() * types.length)];
  const id = `${type.split(' ')[0].toUpperCase()}-2023-${Math.floor(1000 + Math.random() * 9000)}`;

  return {
    id,
    type,
    applicant: {
      name: names[Math.floor(Math.random() * names.length)],
      bsn: Math.floor(100000000 + Math.random() * 900000000).toString(),
      age: 25 + Math.floor(Math.random() * 40),
      profession: 'Unknown'
    },
    status: 'New',
    priority: Math.random() > 0.5 ? 'High' : 'Medium',
    dateReceived: new Date().toISOString().split('T')[0],
    documents: [],
    history: {},
    agentNotes: []
  };
};
