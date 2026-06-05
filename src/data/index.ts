import type { Patient, ClinicalNote, CohortGroup, AuditEntry, TrendPoint } from '../types';

export const CLINICIANS = [
  'Dr. Maya Hernandez',
  'Dr. Emily Carter',
  'Dr. Rachel Kim',
  'Dr. Nora Bennett',
  'Lauren Walsh, LCSW',
  'Priya Shah, PMHNP',
  'Amanda Lewis, LMFT',
  'Chloe Martin, LCSW',
];

export const COHORT_NAMES = [
  'Postpartum Mental Health',
  'Anxiety Therapy',
  'Depression Therapy',
  'Medication Management',
];

const PATIENT_NAMES = [
  'Emma Rodriguez', 'Sofia Martinez', 'Olivia Thompson', 'Ava Williams', 'Isabella Johnson',
  'Mia Davis', 'Charlotte Brown', 'Amelia Jones', 'Harper Garcia', 'Evelyn Miller',
  'Abigail Wilson', 'Emily Moore', 'Elizabeth Taylor', 'Mila Anderson', 'Ella Thomas',
  'Avery Jackson', 'Camila White', 'Aria Harris', 'Scarlett Martin', 'Victoria Clark',
  'Madison Lewis', 'Layla Robinson', 'Penelope Walker', 'Riley Hall', 'Zoey Allen',
  'Nora Young', 'Lily Hernandez', 'Eleanor King', 'Hannah Wright', 'Lillian Lopez',
  'Addison Hill', 'Aubrey Scott', 'Ellie Green', 'Stella Adams', 'Natalie Baker',
  'Zoe Gonzalez', 'Leah Nelson', 'Hazel Carter', 'Violet Mitchell', 'Aurora Perez',
  'Savannah Roberts', 'Audrey Turner', 'Brooklyn Phillips', 'Bella Campbell', 'Claire Parker',
  'Skylar Evans', 'Lucy Edwards', 'Anna Collins', 'Caroline Stewart', 'Genesis Sanchez',
  'Aaliyah Morris', 'Kennedy Rogers', 'Samantha Reed', 'Naomi Cook', 'Elena Morgan',
  'Aria Bell', 'Chloe Murphy', 'Kinsley Bailey', 'Allison Rivera', 'Gabrielle Richardson',
  'Alexa Cox', 'Maya Howard', 'Madelyn Ward', 'Reese Torres', 'Stella Peterson',
  'Serenity Gray', 'Savannah Ramirez', 'Lilliana James', 'Ariana Watson', 'Cora Brooks',
  'Melody Kelly', 'Ariel Price', 'Iris Bennett', 'Rosalie Wood', 'Adeline Barnes',
  'Brooklynn Ross', 'Adaline Henderson', 'Josephine Coleman', 'Paige Flores', 'Eliana Butler',
];

const THEMES_POOL = [
  'anxiety escalation', 'sleep disruption', 'panic episodes', 'medication adherence',
  'missed appointments', 'postpartum symptoms', 'work stress', 'family stress',
  'emotional overwhelm', 'treatment improvement', 'worsening symptoms', 'dropout risk',
  'concentration difficulty', 'appetite changes', 'social withdrawal', 'avoidance behavior',
  'nighttime anxiety', 'partner support', 'treatment motivation', 'mood instability',
];

const TAGS_POOL = [
  'Anxiety', 'Sleep', 'Medication', 'Panic', 'High Risk', 'Rising Acuity',
  'Postpartum', 'Adherence', 'Engagement', 'Follow-up', 'Depression', 'Stress',
];

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function pickN<T>(arr: T[], n: number, rng: () => number): T[] {
  const shuffled = [...arr].sort(() => rng() - 0.5);
  return shuffled.slice(0, n);
}

const RISK_LEVELS: Array<Patient['riskLevel']> = ['low', 'low', 'medium', 'medium', 'medium', 'high', 'high', 'critical'];
const ACUITY_TRENDS: Array<Patient['acuityTrend']> = ['improving', 'stable', 'stable', 'worsening', 'worsening'];
const ENGAGEMENT_LEVELS: Array<Patient['engagementLevel']> = ['high', 'medium', 'medium', 'low'];

const DATES_2026 = [
  'Jan 8', 'Jan 14', 'Jan 22', 'Feb 3', 'Feb 11', 'Feb 19', 'Feb 27',
  'Mar 5', 'Mar 12', 'Mar 19', 'Mar 26', 'Apr 2', 'Apr 8', 'Apr 15',
  'Apr 22', 'Apr 28', 'May 1', 'May 7', 'May 9', 'May 12',
];

const SUGGESTED_ACTIONS = [
  'Schedule follow-up this week',
  'Review medication plan with prescriber',
  'Proactive outreach recommended',
  'Assign care coordinator',
  'Continue current plan — stable progress',
  'Escalate to clinical supervisor',
  'Evaluate dropout risk at next visit',
  'Sleep intervention consult recommended',
];

const NOTE_EXCERPTS: Array<{ text: string; themes: string[]; tags: string[] }> = [
  {
    text: 'Patient reports panic episodes increasing from weekly to nearly daily, especially at night. Sleep reduced to 3–4 hours. Expresses significant distress and difficulty functioning at work.',
    themes: ['panic episodes', 'sleep disruption', 'anxiety escalation', 'work stress'],
    tags: ['Panic', 'Sleep', 'High Risk', 'Rising Acuity'],
  },
  {
    text: 'Patient describes increasing anxiety before work and difficulty leaving home. Avoidance behaviors have expanded over the last two weeks. Partner reports household responsibilities have shifted.',
    themes: ['anxiety escalation', 'avoidance behavior', 'work stress'],
    tags: ['Anxiety', 'High Risk'],
  },
  {
    text: 'Session focused on postpartum mood changes. Patient tearful, reports difficulty bonding with infant, poor appetite, and nighttime anxiety spikes. Partner support described as strong.',
    themes: ['postpartum symptoms', 'nighttime anxiety', 'partner support', 'sleep disruption'],
    tags: ['Postpartum', 'Anxiety', 'Sleep'],
  },
  {
    text: 'Patient missed last two scheduled sessions. When contacted, reports feeling overwhelmed and unable to engage. Medication taken inconsistently. High dropout concern flagged.',
    themes: ['missed appointments', 'emotional overwhelm', 'medication adherence', 'dropout risk'],
    tags: ['High Risk', 'Adherence', 'Follow-up', 'Rising Acuity'],
  },
  {
    text: 'Patient reports noticeable improvement in mood over the past three weeks. Sleep has normalized to 6–7 hours. Panic episodes reduced significantly. Engaging actively with CBT techniques.',
    themes: ['treatment improvement', 'sleep disruption'],
    tags: ['Anxiety', 'Sleep'],
  },
  {
    text: 'Depression symptoms remain moderate. Patient describes persistent low motivation, decreased appetite, and difficulty maintaining daily routines. Medication adjusted last month; partial response noted.',
    themes: ['worsening symptoms', 'medication adherence', 'emotional overwhelm'],
    tags: ['Depression', 'Medication', 'Adherence'],
  },
  {
    text: 'Patient reports feeling stuck. Identifies family stress as primary driver. Sleep disrupted. Has not rescheduled after missed appointment three weeks ago. Expressed ambivalence about treatment.',
    themes: ['family stress', 'sleep disruption', 'missed appointments', 'dropout risk'],
    tags: ['Sleep', 'Follow-up', 'High Risk'],
  },
  {
    text: 'Strong therapeutic alliance noted. Patient completed all homework assignments, reports progress on boundary-setting with family members. Mood lifting. Continue current approach.',
    themes: ['treatment improvement', 'partner support', 'treatment motivation'],
    tags: ['Engagement'],
  },
  {
    text: 'Patient reports medication side effects causing nausea, leading to missed doses. Anxiety elevated as a result. Sleep fragmented. Referred for medication review with PMHNP.',
    themes: ['medication adherence', 'anxiety escalation', 'sleep disruption'],
    tags: ['Medication', 'Anxiety', 'Sleep', 'Adherence'],
  },
  {
    text: 'Postpartum anxiety symptoms discussed at length. Patient struggling with intrusive thoughts about infant safety. Sleep broken into 1–2 hour segments. Strong motivation to engage expressed.',
    themes: ['postpartum symptoms', 'nighttime anxiety', 'sleep disruption', 'treatment motivation'],
    tags: ['Postpartum', 'Anxiety', 'Sleep', 'Rising Acuity'],
  },
  {
    text: 'Patient endorsed concentration difficulty and mood instability at work. Reports recent performance review triggered anxiety spiral. Has maintained appointment attendance. Medication consistent.',
    themes: ['concentration difficulty', 'mood instability', 'work stress', 'anxiety escalation'],
    tags: ['Anxiety', 'Stress'],
  },
  {
    text: 'Significant emotional overwhelm reported. Patient cried throughout session. Identified three major stressors: childcare, finances, partner relationship. Referral to couples therapy discussed.',
    themes: ['emotional overwhelm', 'family stress', 'partner support'],
    tags: ['Stress', 'High Risk'],
  },
  {
    text: 'Patient describes social withdrawal increasing over past month. Cancelled plans with friends, avoiding phone calls. Appetite decreased. Sleep inconsistent. Low energy throughout day.',
    themes: ['social withdrawal', 'worsening symptoms', 'sleep disruption', 'appetite changes'],
    tags: ['Depression', 'Sleep'],
  },
  {
    text: 'Medication adherence reviewed. Patient using pill tracker app — adherence improved to approximately 85% over past 30 days. Reports mood more stable. Fewer panic episodes this week.',
    themes: ['medication adherence', 'treatment improvement'],
    tags: ['Medication', 'Adherence'],
  },
  {
    text: 'Patient reports nighttime anxiety peaks preventing sleep onset. Ruminative thoughts about parenting. Partner supportive but also fatigued. Psychoeducation on sleep hygiene provided.',
    themes: ['nighttime anxiety', 'postpartum symptoms', 'sleep disruption', 'partner support'],
    tags: ['Postpartum', 'Sleep', 'Anxiety'],
  },
  {
    text: 'Increasing work stress correlated with anxiety escalation. Patient describes difficulty delegating and fear of failure at job. Physical symptoms: chest tightness, shortness of breath reported.',
    themes: ['work stress', 'anxiety escalation', 'panic episodes'],
    tags: ['Anxiety', 'Stress', 'Panic'],
  },
  {
    text: 'Patient engaged and motivated this session. Discussed relapse prevention planning. Reports panic episodes now weekly and manageable. Sleep 6+ hours most nights. Discharge planning initiated.',
    themes: ['treatment improvement', 'treatment motivation'],
    tags: ['Engagement'],
  },
  {
    text: 'Mood low despite medication continuation. Patient reports hopelessness, difficulty seeing improvement. Passive ideation denied. Risk assessment completed — no acute safety concern. Continue monitoring.',
    themes: ['worsening symptoms', 'emotional overwhelm', 'medication adherence'],
    tags: ['Depression', 'High Risk', 'Follow-up'],
  },
  {
    text: 'Patient missed appointment without notice. Follow-up call attempted twice. Patient responded by text: "not ready to come in." Dropout risk elevated. Care team alerted.',
    themes: ['missed appointments', 'dropout risk', 'emotional overwhelm'],
    tags: ['Follow-up', 'High Risk', 'Rising Acuity'],
  },
  {
    text: 'Session addressed anxiety management techniques. Patient practiced grounding exercises in session. Reports these helpful during nighttime anxiety episodes. Assigned daily mindfulness practice.',
    themes: ['anxiety escalation', 'nighttime anxiety', 'treatment motivation'],
    tags: ['Anxiety'],
  },
];

function generateNote(id: string, patientId: string, patientIdx: number, noteIdx: number): ClinicalNote {
  const rng = seededRandom(patientIdx * 100 + noteIdx + 7);
  const template = NOTE_EXCERPTS[Math.floor(rng() * NOTE_EXCERPTS.length)];
  const clinician = CLINICIANS[Math.floor(rng() * CLINICIANS.length)];
  const cohort = COHORT_NAMES[Math.floor(rng() * COHORT_NAMES.length)];
  const date = DATES_2026[Math.floor(rng() * DATES_2026.length)];
  const riskLevel = RISK_LEVELS[Math.floor(rng() * RISK_LEVELS.length)];
  const tags = pickN(template.tags, Math.min(3, template.tags.length), rng);

  const anxietyOptions = ['Stable', 'Mildly elevated', 'Worsening', 'Significantly worsening', 'Improving'];
  const sleepOptions = ['Normal (6–8 hrs)', 'Mildly disrupted', 'Disrupted (4–5 hrs)', 'Severely disrupted (< 4 hrs)'];
  const adherenceOptions = ['Consistent', 'Mostly consistent', 'Inconsistent', 'Poor'];
  const trendOptions = ['Improving', 'Stable', 'Worsening'];

  return {
    id,
    patientId,
    date: `${date}, 2026`,
    clinician,
    cohort,
    riskLevel,
    themes: template.themes,
    excerpt: template.text.slice(0, 120) + '…',
    fullText: template.text,
    tags,
    signals: {
      symptoms: pickN(['panic episodes', 'sleep disruption', 'concentration difficulty', 'mood instability', 'appetite changes', 'social withdrawal'], 3, rng),
      anxietyTrend: pick(anxietyOptions, rng),
      depressionTrend: pick(trendOptions, rng),
      sleepQuality: pick(sleepOptions, rng),
      medicationAdherence: pick(adherenceOptions, rng),
      appointmentAdherence: pick(['Consistent', 'One missed', 'Multiple missed'], rng),
      riskFlags: template.tags.includes('High Risk') ? ['Rising anxiety', 'Appointment disengagement risk'] : [],
      protectiveFactors: rng() > 0.5 ? ['Partner support', 'Treatment motivation'] : ['Treatment motivation'],
      treatmentResponse: pick(['Positive', 'Partial', 'Minimal', 'Pending assessment'], rng),
      suggestedFollowUp: pick(SUGGESTED_ACTIONS, rng),
      acuityTrend: pick(trendOptions, rng),
      confidenceScore: Math.round(82 + rng() * 17),
    },
  };
}

export const PATIENTS: Patient[] = PATIENT_NAMES.map((name, i) => {
  const rng = seededRandom(i * 31 + 17);
  const cohort = COHORT_NAMES[Math.floor(rng() * COHORT_NAMES.length)];
  const clinician = CLINICIANS[Math.floor(rng() * CLINICIANS.length)];
  const riskLevel = RISK_LEVELS[Math.floor(rng() * RISK_LEVELS.length)];
  const acuityTrend = ACUITY_TRENDS[Math.floor(rng() * ACUITY_TRENDS.length)];
  const engagementLevel = ENGAGEMENT_LEVELS[Math.floor(rng() * ENGAGEMENT_LEVELS.length)];
  const themes = pickN(THEMES_POOL, 3 + Math.floor(rng() * 3), rng);
  const noteCount = 2 + Math.floor(rng() * 5);

  return {
    id: `PT-${1001 + i}`,
    name,
    age: 24 + Math.floor(rng() * 22),
    cohort,
    clinician,
    riskLevel,
    acuityTrend,
    themes,
    lastVisit: pick(DATES_2026.slice(10), rng) + ', 2026',
    engagementLevel,
    noteCount,
    suggestedAction: pick(SUGGESTED_ACTIONS, rng),
  };
});

// Generate 250 clinical notes distributed across 80 patients
let noteCounter = 0;
export const CLINICAL_NOTES: ClinicalNote[] = [];

PATIENTS.forEach((patient, pi) => {
  for (let ni = 0; ni < patient.noteCount; ni++) {
    noteCounter++;
    const note = generateNote(`NOTE-${noteCounter.toString().padStart(4, '0')}`, patient.id, pi, ni);
    note.clinician = patient.clinician;
    note.cohort = patient.cohort;
    CLINICAL_NOTES.push(note);
  }
});

// Ensure we reach 250 by adding extra notes to patients
while (CLINICAL_NOTES.length < 250) {
  const pi = CLINICAL_NOTES.length % 80;
  const ni = Math.floor(CLINICAL_NOTES.length / 80) + 10;
  noteCounter++;
  const note = generateNote(`NOTE-${noteCounter.toString().padStart(4, '0')}`, PATIENTS[pi].id, pi, ni);
  note.clinician = PATIENTS[pi].clinician;
  note.cohort = PATIENTS[pi].cohort;
  CLINICAL_NOTES.push(note);
}

export const COHORTS: CohortGroup[] = [
  {
    id: 'cohort-1',
    name: 'Rising Anxiety + Sleep Disruption',
    description: 'Patients with documented anxiety escalation and concurrent sleep deterioration signals across recent notes.',
    patientCount: 19,
    noteCount: 47,
    confidence: 94,
    color: 'bg-blue-50 border-blue-200',
    colorDark: 'text-blue-700',
    suggestedAction: 'Schedule care coordinator review; consider sleep-focused intervention',
    trend: 'worsening',
  },
  {
    id: 'cohort-2',
    name: 'Postpartum Sleep Deterioration',
    description: 'Postpartum patients showing nighttime anxiety and sleep disruption patterns, often co-occurring with mood concerns.',
    patientCount: 14,
    noteCount: 38,
    confidence: 91,
    color: 'bg-purple-50 border-purple-200',
    colorDark: 'text-purple-700',
    suggestedAction: 'Earlier sleep intervention; proactive follow-up after escalation signals',
    trend: 'worsening',
  },
  {
    id: 'cohort-3',
    name: 'Medication Adherence Risk',
    description: 'Patients with repeated documentation of inconsistent medication use, often linked to side effects or high-stress periods.',
    patientCount: 22,
    noteCount: 54,
    confidence: 88,
    color: 'bg-amber-50 border-amber-200',
    colorDark: 'text-amber-700',
    suggestedAction: 'PMHNP review of current regimen; barrier assessment recommended',
    trend: 'stable',
  },
  {
    id: 'cohort-4',
    name: 'Missed Appointment + Worsening Symptoms',
    description: 'Patients combining appointment disengagement with symptom escalation — highest dropout risk signal.',
    patientCount: 9,
    noteCount: 21,
    confidence: 96,
    color: 'bg-red-50 border-red-200',
    colorDark: 'text-red-700',
    suggestedAction: 'Proactive outreach within 48 hours; care team alert issued',
    trend: 'worsening',
  },
  {
    id: 'cohort-5',
    name: 'Improving Therapy Response',
    description: 'Patients demonstrating consistent progress signals: reduced panic frequency, improved sleep, maintained appointment attendance.',
    patientCount: 16,
    noteCount: 42,
    confidence: 92,
    color: 'bg-emerald-50 border-emerald-200',
    colorDark: 'text-emerald-700',
    suggestedAction: 'Continue current plan; begin discharge planning discussion',
    trend: 'improving',
  },
];

// PT-1021 full timeline notes
export const PT1021_NOTES = [
  {
    date: 'Mar 12, 2026',
    clinician: 'Dr. Emily Carter',
    excerpt: 'Patient reports anxiety manageable week-to-week with therapy. Panic episodes approximately once per week, often triggered by work deadlines. Sleep averaging 6–7 hours. Medication consistent. Engaged in session.',
    signals: ['weekly panic episodes', 'work-related anxiety', 'stable sleep'],
    riskLevel: 'medium' as const,
    tags: ['Anxiety', 'Stress'],
  },
  {
    date: 'Apr 8, 2026',
    clinician: 'Dr. Emily Carter',
    excerpt: 'Noticeable change in presentation. Patient reports panic episodes increasing — now 3–4 times per week. Sleep declining to 5 hours. Work stress intensifying. Discussed increasing session frequency.',
    signals: ['escalating panic frequency', 'sleep deterioration', 'work stress'],
    riskLevel: 'high' as const,
    tags: ['Anxiety', 'Sleep', 'Rising Acuity'],
  },
  {
    date: 'Apr 22, 2026',
    clinician: 'Dr. Emily Carter',
    excerpt: 'Patient reports panic episodes increasing from weekly to nearly daily, especially at night. Sleep reduced to 3–4 hours. Expresses significant distress and difficulty functioning at work. Risk level elevated.',
    signals: ['near-daily panic episodes', 'severe sleep disruption', 'functional impairment'],
    riskLevel: 'critical' as const,
    tags: ['Panic', 'Sleep', 'High Risk', 'Rising Acuity'],
  },
  {
    date: 'May 7, 2026',
    clinician: 'Dr. Emily Carter',
    excerpt: 'Follow-up after care coordinator outreach. Patient attended — reports slight improvement with increased session frequency. Panic episodes down to 3–4x/week. Sleep marginally improved (4–5 hrs). Medication consistent. Cautiously stable.',
    signals: ['slight improvement', 'reduced panic frequency', 'marginal sleep recovery'],
    riskLevel: 'high' as const,
    tags: ['Anxiety', 'Sleep', 'Follow-up'],
  },
];

export const AUDIT_ENTRIES: AuditEntry[] = [
  {
    id: 'audit-001',
    query: 'Which patients show signs of worsening anxiety over the last 60 days?',
    sourceNotes: 37,
    patientsAffected: 14,
    confidence: 'High',
    generatedAt: 'May 13, 2026 — 9:14 AM',
    action: 'Exported to care coordinator queue',
    sources: [
      {
        patientId: 'PT-1021',
        date: 'Apr 22, 2026',
        clinician: 'Dr. Emily Carter',
        excerpt: 'Patient reports panic episodes increasing from weekly to nearly daily, especially at night. Sleep reduced to 3–4 hours.',
        signals: ['worsening panic frequency', 'sleep deterioration'],
      },
      {
        patientId: 'PT-1044',
        date: 'Apr 28, 2026',
        clinician: 'Lauren Walsh, LCSW',
        excerpt: 'Patient describes increasing anxiety before work and difficulty leaving home.',
        signals: ['worsening anxiety', 'avoidance behavior'],
      },
      {
        patientId: 'PT-1033',
        date: 'May 2, 2026',
        clinician: 'Dr. Rachel Kim',
        excerpt: 'Significant escalation in reported panic frequency. Patient now experiencing episodes during work hours, impacting performance.',
        signals: ['panic escalation', 'functional impairment'],
      },
    ],
  },
  {
    id: 'audit-002',
    query: 'Which patients may be at risk of dropping out of care?',
    sourceNotes: 21,
    patientsAffected: 9,
    confidence: 'High',
    generatedAt: 'May 13, 2026 — 10:02 AM',
    action: 'Shared with clinical supervisor',
    sources: [
      {
        patientId: 'PT-1058',
        date: 'May 1, 2026',
        clinician: 'Chloe Martin, LCSW',
        excerpt: 'Patient missed appointment without notice. Follow-up call attempted twice. Patient responded by text: "not ready to come in."',
        signals: ['missed appointments', 'disengagement signal'],
      },
      {
        patientId: 'PT-1067',
        date: 'Apr 30, 2026',
        clinician: 'Amanda Lewis, LMFT',
        excerpt: 'Patient describes feeling overwhelmed and unable to prioritize therapy. Has not rescheduled after missed appointment three weeks ago.',
        signals: ['dropout risk', 'emotional overwhelm'],
      },
    ],
  },
  {
    id: 'audit-003',
    query: 'Compare postpartum patients with the general anxiety therapy cohort.',
    sourceNotes: 66,
    patientsAffected: 33,
    confidence: 'High',
    generatedAt: 'May 12, 2026 — 2:47 PM',
    action: 'Reviewed in clinical team meeting',
    sources: [
      {
        patientId: 'PT-1003',
        date: 'Apr 15, 2026',
        clinician: 'Priya Shah, PMHNP',
        excerpt: 'Session focused on postpartum mood changes. Patient tearful, reports difficulty bonding with infant, poor appetite, and nighttime anxiety spikes.',
        signals: ['postpartum symptoms', 'sleep disruption', 'nighttime anxiety'],
      },
    ],
  },
  {
    id: 'audit-004',
    query: 'Analyze and structure this clinical note — PT-1021 Apr 22, 2026.',
    sourceNotes: 1,
    patientsAffected: 1,
    confidence: 'Very High',
    generatedAt: 'May 12, 2026 — 11:30 AM',
    action: 'Saved to patient record',
    sources: [
      {
        patientId: 'PT-1021',
        date: 'Apr 22, 2026',
        clinician: 'Dr. Emily Carter',
        excerpt: 'Patient reports panic episodes increasing from weekly to nearly daily, especially at night. Sleep reduced to 3–4 hours.',
        signals: ['rising anxiety', 'sleep deterioration', 'functional impairment'],
      },
    ],
  },
];

export const TREND_DATA: Record<string, TrendPoint[]> = {
  anxietyTrend: [
    { month: 'Nov', value: 18 }, { month: 'Dec', value: 21 }, { month: 'Jan', value: 24 },
    { month: 'Feb', value: 28 }, { month: 'Mar', value: 31 }, { month: 'Apr', value: 37 },
    { month: 'May', value: 34 },
  ],
  sleepDisruption: [
    { month: 'Nov', value: 14 }, { month: 'Dec', value: 17 }, { month: 'Jan', value: 19 },
    { month: 'Feb', value: 23 }, { month: 'Mar', value: 29 }, { month: 'Apr', value: 33 },
    { month: 'May', value: 31 },
  ],
  medicationAdherence: [
    { month: 'Nov', value: 12 }, { month: 'Dec', value: 14 }, { month: 'Jan', value: 16 },
    { month: 'Feb', value: 18 }, { month: 'Mar', value: 17 }, { month: 'Apr', value: 19 },
    { month: 'May', value: 22 },
  ],
  missedAppointments: [
    { month: 'Nov', value: 4 }, { month: 'Dec', value: 5 }, { month: 'Jan', value: 6 },
    { month: 'Feb', value: 7 }, { month: 'Mar', value: 8 }, { month: 'Apr', value: 11 },
    { month: 'May', value: 9 },
  ],
  risingAcuity: [
    { month: 'Nov', value: 8 }, { month: 'Dec', value: 10 }, { month: 'Jan', value: 12 },
    { month: 'Feb', value: 15 }, { month: 'Mar', value: 18 }, { month: 'Apr', value: 23 },
    { month: 'May', value: 21 },
  ],
};

export const COHORT_COMPARE_DATA = [
  { metric: 'Sleep Disruption', postpartum: 68, anxiety: 47 },
  { metric: 'Nighttime Anxiety', postpartum: 74, anxiety: 51 },
  { metric: 'Missed Appointments', postpartum: 22, anxiety: 38 },
  { metric: 'Med Adherence Issues', postpartum: 41, anxiety: 39 },
  { metric: 'Work Stress Mentions', postpartum: 28, anxiety: 56 },
  { metric: 'Treatment Motivation', postpartum: 72, anxiety: 68 },
];

export const RISK_DISTRIBUTION = [
  { name: 'Low', value: 28, color: '#10b981' },
  { name: 'Medium', value: 29, color: '#f59e0b' },
  { name: 'High', value: 17, color: '#ef4444' },
  { name: 'Critical', value: 6, color: '#7c3aed' },
];

export const THEME_FREQUENCY = [
  { theme: 'Anxiety Escalation', count: 47 },
  { theme: 'Sleep Disruption', count: 43 },
  { theme: 'Medication Adherence', count: 38 },
  { theme: 'Missed Appointments', count: 29 },
  { theme: 'Emotional Overwhelm', count: 27 },
  { theme: 'Postpartum Symptoms', count: 24 },
  { theme: 'Work Stress', count: 22 },
  { theme: 'Panic Episodes', count: 19 },
];

export const CASELOAD_DATA = [
  { clinician: 'Dr. E. Carter', rising: 6, stable: 8, improving: 4 },
  { clinician: 'Dr. M. Hernandez', rising: 4, stable: 10, improving: 5 },
  { clinician: 'Lauren Walsh', rising: 5, stable: 7, improving: 3 },
  { clinician: 'Priya Shah', rising: 3, stable: 6, improving: 4 },
  { clinician: 'Dr. R. Kim', rising: 3, stable: 5, improving: 2 },
  { clinician: 'Amanda Lewis', rising: 2, stable: 4, improving: 2 },
];
