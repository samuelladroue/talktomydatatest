import { useState, useEffect, useRef, useCallback } from 'react';
import {
  MessageSquareText, CheckCircle,
  BookOpen, Sparkles, AlertCircle, Plus, ArrowUp, Loader2,
  Lightbulb, X, ArrowRight, FileText
} from 'lucide-react';
import type { PageId, RiskLevel } from '../types';
import { RiskBadge } from '../components/ui/Badge';

interface AskMyDataProps {
  navigate: (page: PageId) => void;
  consumePendingQuery?: () => string;
}

interface Source {
  patient: string;
  date: string;
  clinician: string;
  excerpt: string;
  signals: string[];
  fullNote: string;
  cohort: string;
  riskLevel: RiskLevel;
}

interface BadgeStyle {
  text: string;
  bg: string;
  border: string;
  color: string;
}

interface Script {
  loadingSteps: string[];
  response: string;
  badges: BadgeStyle[];
  sources: Source[];
  kind?: 'structured';
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  displayedText?: string;
  phase?: 'loading' | 'streaming' | 'done';
  loadingStep?: number;
  loadingSteps?: string[];
  badges?: BadgeStyle[];
  sources?: Source[];
  kind?: 'structured' | 'generic';
  totalNotes?: number;
}

const SCRIPTS: Record<string, Script> = {
  worseningAnxiety: {
    loadingSteps: [
      'Retrieving relevant notes…',
      'Extracting clinical signals…',
      'Grounding findings in source excerpts…',
    ],
    response: `I identified 14 patients with source-backed signals of worsening anxiety over the last 60 days.

The strongest concentration appears in the Anxiety Therapy and Postpartum Mental Health cohorts. Common indicators include increasing panic episodes, worsening sleep quality, repeated mentions of feeling overwhelmed, and missed or shortened therapy sessions.

Key findings:
• 14 patients show worsening anxiety patterns
• 9 also report sleep deterioration
• 5 missed at least one appointment in the last 30 days
• 4 report inconsistent medication adherence
• 3 patients should be prioritized for care coordinator follow-up

Recommended action:
Review the 3 highest-priority patients before their next scheduled visit and consider proactive outreach for patients showing both anxiety escalation and appointment adherence issues.

Confidence:
High — grounded in 37 clinical note excerpts across 14 patients.

This output is intended for clinical review and operational prioritization. It is not a diagnosis.`,
    badges: [
      { text: 'Grounded in 37 notes', bg: 'rgba(59,130,246,0.06)', border: 'rgba(59,130,246,0.20)', color: '#1D4ED8' },
      { text: 'High confidence', bg: 'rgba(16,185,129,0.06)', border: 'rgba(16,185,129,0.20)', color: '#047857' },
      { text: 'Suggested for clinical review', bg: 'rgba(245,158,11,0.07)', border: 'rgba(245,158,11,0.20)', color: '#B45309' },
    ],
    sources: [
      {
        patient: 'PT-1021', date: 'Apr 22, 2026', clinician: 'Dr. Emily Carter',
        cohort: 'Anxiety Therapy', riskLevel: 'high',
        excerpt: 'Patient reports panic episodes increasing from weekly to nearly daily, especially at night. Sleep reduced to 3–4 hours.',
        signals: ['worsening panic frequency', 'sleep deterioration'],
        fullNote: `Patient arrived 5 minutes late, visibly distressed. Patient reports panic episodes increasing from weekly to nearly daily, especially at night. Sleep reduced to 3–4 hours. Episodes typically begin with chest tightness, racing thoughts, and intrusive worry about work performance. Patient identifies recent project deadline and team restructuring as primary triggers.

Sertraline 50mg reported as inconsistently taken — patient forgets doses during high-stress evenings. Discussed grounding techniques and breathing exercises in session. Patient practiced 4-7-8 breathing with moderate success.

Patient remains motivated to continue treatment. Strong partner support at home noted. Care coordinator notified for outreach. Risk level escalated from medium to high. Follow-up scheduled in 7 days; consider PMHNP review at next visit.`,
      },
      {
        patient: 'PT-1044', date: 'Apr 28, 2026', clinician: 'Lauren Walsh, LCSW',
        cohort: 'Anxiety Therapy', riskLevel: 'high',
        excerpt: 'Patient describes increasing anxiety before work and difficulty leaving home. Avoidance behaviors have expanded over the last two weeks.',
        signals: ['worsening anxiety', 'avoidance behavior'],
        fullNote: `Session began with patient apologizing for missing last week's appointment. Patient describes increasing anxiety before work and difficulty leaving home. Avoidance behaviors have expanded over the last two weeks. Patient reports calling out sick from work three times this month — previously reliable attendance.

Discussed cognitive distortions and patient's fear of judgment from colleagues. Identified pattern: anxiety peaks Sunday evenings, persists through Monday morning. Sleep has shifted later; patient reports difficulty getting up before 9 AM.

Protective factors include continued daily walks with partner and weekly contact with sister. Agreed to schedule a video session if leaving home becomes too difficult before next appointment. Reinforced importance of session attendance for treatment continuity.`,
      },
      {
        patient: 'PT-1033', date: 'May 2, 2026', clinician: 'Dr. Rachel Kim',
        cohort: 'Anxiety Therapy', riskLevel: 'critical',
        excerpt: 'Significant escalation in reported panic frequency. Patient now experiencing episodes during work hours, impacting performance.',
        signals: ['panic escalation', 'functional impairment'],
        fullNote: `Significant escalation in reported panic frequency. Patient now experiencing episodes during work hours, impacting performance. Patient reports being asked to step away from a client meeting last Thursday due to visible distress. HR has not been notified, but patient is worried about job security.

Somatic symptoms include shortness of breath, heart palpitations, and a sense of impending doom that lasts 10–15 minutes. Sleep is fragmented — patient wakes 3–4 times per night with anticipatory anxiety about the next workday.

Referral made to PMHNP for medication evaluation. Discussed FMLA paperwork options if needed. Recommended twice-weekly sessions for the next month. Patient agreed and expressed relief at having a clear plan.`,
      },
    ],
  },
  dropoutRisk: {
    loadingSteps: [
      'Scanning for disengagement signals…',
      'Cross-referencing appointment history…',
      'Grounding answer in source notes…',
    ],
    response: `I identified 9 patients with elevated dropout risk signals based on missed appointments, declining engagement, inconsistent follow-through, and repeated documentation of overwhelm or avoidance behaviors.

Key findings:
• 9 patients show elevated dropout risk
• 6 missed multiple appointments in the last 30 days
• 5 report difficulty maintaining routines
• 3 have not rescheduled after missed appointments
• 2 have documented ambivalence about treatment continuation

Recommended action:
Prioritize proactive outreach for patients with both symptom escalation and declining attendance patterns. Consider barrier assessment — transportation, childcare, and overwhelm were most commonly cited.

Confidence:
High — grounded in 21 clinical notes.

This output is intended for clinical review and operational prioritization. It is not a diagnosis.`,
    badges: [
      { text: 'Grounded in 21 notes', bg: 'rgba(59,130,246,0.06)', border: 'rgba(59,130,246,0.20)', color: '#1D4ED8' },
      { text: 'High confidence', bg: 'rgba(16,185,129,0.06)', border: 'rgba(16,185,129,0.20)', color: '#047857' },
      { text: 'Urgent: proactive outreach', bg: 'rgba(239,68,68,0.06)', border: 'rgba(239,68,68,0.20)', color: '#B91C1C' },
    ],
    sources: [
      {
        patient: 'PT-1058', date: 'May 1, 2026', clinician: 'Chloe Martin, LCSW',
        cohort: 'Depression Therapy', riskLevel: 'high',
        excerpt: 'Patient missed appointment without notice. Follow-up call attempted twice. Patient responded by text: "not ready to come in." Dropout risk elevated.',
        signals: ['missed appointments', 'disengagement signal'],
        fullNote: `Patient missed appointment without notice. Follow-up call attempted twice. Patient responded by text: "not ready to come in." Dropout risk elevated. This is the third missed appointment in five weeks. Previous missed appointments were rescheduled within 48 hours; current pattern shows a marked decline in engagement.

Last in-session notes from April 12 documented mild dissociation, flat affect, and difficulty articulating goals. Patient reported feeling "numb" and uncertain about whether therapy was helping. Discussed care continuity at that time.

Care team notified. Recommend warm outreach by clinical supervisor within 48 hours. Consider brief check-in call rather than full session to lower barrier to re-engagement. Document any safety concerns; current notes do not indicate acute risk.`,
      },
      {
        patient: 'PT-1067', date: 'Apr 30, 2026', clinician: 'Amanda Lewis, LMFT',
        cohort: 'Anxiety Therapy', riskLevel: 'high',
        excerpt: 'Patient describes feeling overwhelmed and unable to prioritize therapy. Has not rescheduled after missed appointment three weeks ago. Expressed ambivalence about treatment.',
        signals: ['dropout risk', 'emotional overwhelm', 'ambivalence'],
        fullNote: `Brief phone check-in following two missed appointments. Patient describes feeling overwhelmed and unable to prioritize therapy. Has not rescheduled after missed appointment three weeks ago. Expressed ambivalence about treatment, stating "I'm not sure if this is helping anymore."

Identified competing demands: increased work hours, family caretaking responsibilities, financial strain. Patient acknowledged anxiety symptoms are still present but described them as "background noise" she can manage. Declined offered video session.

Agreed to a 15-minute phone check-in next Friday to reassess. Provided 24/7 crisis line as a precaution. Considering offering reduced-frequency maintenance sessions rather than weekly cadence.`,
      },
    ],
  },
  structureNote: {
    loadingSteps: [
      'Parsing clinical note…',
      'Extracting structured signals…',
      'Scoring confidence…',
    ],
    response: '',
    badges: [],
    sources: [],
    kind: 'structured',
  },
  patientPregnancy: {
    loadingSteps: [
      'Locating patient record…',
      'Scanning clinical notes for pregnancy and family context…',
      'Grounding answer in source notes…',
    ],
    response: `No — Luna Rossa (PT-1042) is not currently pregnant.

Recent clinical notes confirm:
• One daughter, age 4 — referenced in parenting discussions
• Her sister is currently 6 months pregnant — a recurring topic in recent sessions
• No prenatal appointments or pregnancy-related symptoms documented in the past 12 months

The patient's last pregnancy-related documentation is from her daughter's postpartum period in early 2022.

Confidence:
High — grounded in 2 source notes from the last 12 months.

This output is intended for clinical review and should be verified directly with the patient.`,
    badges: [],
    sources: [
      {
        patient: 'PT-1042', date: 'Apr 18, 2026', clinician: 'Dr. Maya Hernandez',
        cohort: 'Anxiety Therapy', riskLevel: 'medium',
        excerpt: 'Patient reports increased stress around her sister, who is 6 months pregnant and has had recent prenatal complications. Patient cites comparing her own postpartum experience with her sister\'s situation.',
        signals: ['family stress', 'historical postpartum'],
        fullNote: `Routine follow-up. Patient reports increased stress around her sister, who is 6 months pregnant and has had recent prenatal complications. Patient cites comparing her own postpartum experience with her sister's situation, which she describes as "bringing back hard memories." Patient also reports nighttime anxiety has returned after several stable months.

Reviewed coping techniques from earlier sessions. Patient agreed to schedule a check-in with sister and limit doom-scrolling pregnancy forums in the evening. No safety concerns. Medication consistent.

Patient mentions her 4-year-old daughter is doing well — currently enrolled in pre-K. Discussed how to manage potential disruption when sister gives birth. Follow-up scheduled in two weeks.`,
      },
      {
        patient: 'PT-1042', date: 'Feb 24, 2026', clinician: 'Lauren Walsh, LCSW',
        cohort: 'Anxiety Therapy', riskLevel: 'medium',
        excerpt: 'Discussion focused on parenting her 4-year-old daughter. Patient mentions arranging childcare coverage during her sister\'s upcoming maternity leave.',
        signals: ['parenting', 'family planning'],
        fullNote: `Discussion focused on parenting her 4-year-old daughter. Patient mentions arranging childcare coverage during her sister's upcoming maternity leave — sister is currently 6 months pregnant. Patient identifies this as both a stressor (additional family logistics) and a source of motivation (family bonding).

Patient reflected on her own postpartum experience approximately 4 years ago and how it shaped her current anxiety patterns. Identified pattern: anxiety historically spikes during major family transitions.

Mood stable overall. Sleep within normal range. Medication adherence good. No new concerns this session. Continue current plan.`,
      },
    ],
  },
  compareCohorts: {
    loadingSteps: [
      'Loading postpartum cohort signals…',
      'Loading anxiety therapy cohort signals…',
      'Computing cross-cohort comparison…',
    ],
    response: `Postpartum patients show significantly higher sleep disruption and nighttime anxiety signals, while the broader Anxiety Therapy cohort shows higher work-related stress and missed appointment patterns.

Key findings:
• Sleep disruption mentions are 42% higher in the postpartum cohort
• Missed appointment rates are 18% higher in the Anxiety Therapy cohort
• Medication adherence concerns appear in both cohorts at similar levels (41% vs 39%)
• Work stress is the primary external driver for Anxiety Therapy patients
• Nighttime anxiety is the primary driver for postpartum patients

Operational insights:
Postpartum patients may benefit from earlier sleep-focused intervention and proactive follow-up after escalation signals appear. Anxiety Therapy patients show stronger attendance risk and may benefit from engagement check-ins and barrier assessment.

Confidence:
High — grounded in 66 clinical note excerpts across 33 patients.

This output is intended for clinical review and operational prioritization. It is not a diagnosis.`,
    badges: [
      { text: 'Grounded in 66 notes', bg: 'rgba(59,130,246,0.06)', border: 'rgba(59,130,246,0.20)', color: '#1D4ED8' },
      { text: 'High confidence', bg: 'rgba(16,185,129,0.06)', border: 'rgba(16,185,129,0.20)', color: '#047857' },
      { text: 'Cohort comparison', bg: 'rgba(139,92,246,0.06)', border: 'rgba(139,92,246,0.20)', color: '#6D28D9' },
    ],
    sources: [
      {
        patient: 'PT-1003', date: 'Apr 15, 2026', clinician: 'Priya Shah, PMHNP',
        cohort: 'Postpartum Mental Health', riskLevel: 'medium',
        excerpt: 'Session focused on postpartum mood changes. Patient tearful, reports difficulty bonding with infant, poor appetite, and nighttime anxiety spikes. Partner support described as strong.',
        signals: ['postpartum symptoms', 'nighttime anxiety', 'sleep disruption'],
        fullNote: `Session focused on postpartum mood changes. Patient tearful, reports difficulty bonding with infant, poor appetite, and nighttime anxiety spikes. Partner support described as strong. Infant is 11 weeks old. Patient denies suicidal or homicidal ideation. EPDS score 14 (mild-moderate range).

Discussed normalization of postpartum mood changes while validating the patient's distress. Patient is breastfeeding; reviewed medication considerations. Started sertraline 25mg, plan to titrate to 50mg in two weeks if tolerated.

Referred to postpartum support group meeting Thursdays at the wellness center. Lactation consultant referral also placed at patient's request. Follow-up scheduled in two weeks. Patient committed to daily walks with infant for sunlight exposure and gentle activity.`,
      },
      {
        patient: 'PT-1029', date: 'Apr 19, 2026', clinician: 'Dr. Maya Hernandez',
        cohort: 'Anxiety Therapy', riskLevel: 'medium',
        excerpt: 'Patient endorses increasing anxiety before work and difficulty maintaining concentration. Missed one session last month. Medication consistent.',
        signals: ['work stress', 'concentration difficulty', 'partial disengagement'],
        fullNote: `Routine 4-week follow-up. Patient endorses increasing anxiety before work and difficulty maintaining concentration. Missed one session last month. Medication consistent. Anxiety reported as 6/10 on most workdays, decreasing to 3/10 on weekends.

Work stress identified as primary driver — recent promotion has shifted patient into more client-facing role. Patient feels prepared technically but anxious about social/political dynamics of the new role. Practiced reframing techniques in session.

No medication adjustments needed at this time. Patient demonstrating good insight and engagement. Continue current sertraline dose. Follow-up in 4 weeks.`,
      },
    ],
  },
};

const GENERIC_RESPONSE = `I searched 250 indexed clinical notes but couldn't find specific patterns that closely match your query.

Try rephrasing or focusing on a single clinical signal — for example:
• "patients with sleep disruption in the last 30 days"
• "rising acuity in the postpartum cohort"
• "patients with inconsistent medication adherence"

You can also pick one of the suggested prompts on the left.`;

const RAW_NOTE = `Patient reports increased panic episodes over the past month, difficulty sleeping, and worsening concentration at work. She missed two therapy sessions due to feeling overwhelmed and states medication helps when taken consistently, though she forgets doses during high-stress periods. Patient remains motivated to improve and identifies strong partner support at home.`;

const EXTRACTED = {
  symptoms: ['panic episodes', 'sleep disruption', 'concentration difficulty'],
  anxietyTrend: 'Worsening',
  sleepQuality: 'Deteriorating',
  medicationAdherence: 'Inconsistent',
  appointmentAdherence: 'Two sessions missed',
  riskFlags: ['rising anxiety', 'appointment disengagement risk'],
  protectiveFactors: ['strong partner support', 'treatment motivation'],
  suggestedCohort: 'Rising anxiety + sleep disruption + adherence risk',
  confidence: 'Very high',
  confidenceScore: 96,
};

const SUGGESTED_PROMPTS = [
  'Which patients show worsening anxiety over the last 60 days?',
  'Is the patient Luna Rossa currently pregnant?',
  'Which patients may be at risk of dropping out of care?',
  'Analyze and structure this clinical note',
  'Compare postpartum vs anxiety therapy cohorts',
];

function matchScript(text: string): Script | null {
  const lower = text.toLowerCase();
  if (lower.includes('luna rossa') || lower.includes('pregnant') || lower.includes('pregnancy')) return SCRIPTS.patientPregnancy;
  if ((lower.includes('worsening') && lower.includes('anxiety')) || (lower.includes('anxiety') && lower.includes('60 days'))) return SCRIPTS.worseningAnxiety;
  if (lower.includes('drop out') || lower.includes('dropout') || lower.includes('dropping out') || lower.includes('disengage')) return SCRIPTS.dropoutRisk;
  if (lower.includes('analyze') || lower.includes('structure this') || lower.includes('structure a') || lower.includes('extract from this')) return SCRIPTS.structureNote;
  if (lower.includes('compare') && (lower.includes('postpartum') || lower.includes('anxiety therapy') || lower.includes('cohort'))) return SCRIPTS.compareCohorts;
  return null;
}

function SourceCardComponent({ source, index, onOpen }: { source: Source; index: number; onOpen: (s: Source) => void }) {
  return (
    <button
      className="w-full text-left rounded-[10px] overflow-hidden source-card-enter group transition-all duration-200"
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid rgba(15,23,42,0.06)',
        animationDelay: `${index * 80}ms`,
      }}
      onClick={() => onOpen(source)}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(59,130,246,0.30)'; e.currentTarget.style.boxShadow = '0 4px 12px -4px rgba(15,23,42,0.06)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(15,23,42,0.06)'; e.currentTarget.style.boxShadow = 'none'; }}
    >
      <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-[10.5px] font-medium px-1.5 py-0.5 rounded" style={{ backgroundColor: 'rgba(15,23,42,0.04)', color: '#64748B' }}>{index + 1}</span>
          <span className="text-[11.5px] font-mono font-medium" style={{ color: '#3B82F6' }}>{source.patient}</span>
          <span style={{ color: '#CBD5E1' }}>·</span>
          <span className="text-[11.5px]" style={{ color: '#94A3B8' }}>{source.date}</span>
          <span style={{ color: '#CBD5E1' }}>·</span>
          <span className="text-[11.5px] truncate" style={{ color: '#94A3B8' }}>{source.clinician}</span>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className="text-[10.5px] opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: '#3B82F6' }}>View source</span>
          <ArrowRight size={11} strokeWidth={1.75} style={{ color: '#94A3B8' }} className="transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </button>
  );
}

function HighlightedNote({ fullNote, excerpt }: { fullNote: string; excerpt: string }) {
  const paragraphs = fullNote.split('\n\n');
  return (
    <div className="space-y-3.5">
      {paragraphs.map((para, i) => {
        const idx = para.indexOf(excerpt);
        if (idx === -1) {
          return (
            <p key={i} className="text-[13px] leading-[1.7]" style={{ color: '#334155' }}>{para}</p>
          );
        }
        const before = para.slice(0, idx);
        const after = para.slice(idx + excerpt.length);
        return (
          <p key={i} className="text-[13px] leading-[1.7]" style={{ color: '#334155' }}>
            {before}
            <mark
              className="px-0.5 rounded-[2px]"
              style={{
                backgroundColor: 'rgba(250,204,21,0.30)',
                color: '#0F172A',
                fontWeight: 500,
                boxShadow: 'inset 0 -2px 0 rgba(250,204,21,0.70)',
              }}
            >
              {excerpt}
            </mark>
            {after}
          </p>
        );
      })}
    </div>
  );
}

function SourcePanel({
  source, sourceIndex, totalSources, onClose, navigate,
}: {
  source: Source;
  sourceIndex: number;
  totalSources: number;
  onClose: () => void;
  navigate: (page: PageId, patientId?: string) => void;
}) {
  // ESC to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <>
      <div
        className="fixed inset-0 z-30 animate-fade-in"
        style={{ backgroundColor: 'rgba(15,23,42,0.20)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
      />
      <div
        className="fixed right-0 top-14 bottom-0 w-[460px] z-40 flex flex-col animate-slide-up"
        style={{
          backgroundColor: '#FFFFFF',
          borderLeft: '1px solid rgba(15,23,42,0.06)',
          boxShadow: '-16px 0 40px -12px rgba(15,23,42,0.12)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: '1px solid rgba(15,23,42,0.05)' }}>
          <div className="flex items-center gap-2">
            <BookOpen size={13} strokeWidth={1.75} style={{ color: '#94A3B8' }} />
            <span className="text-[12px] font-medium" style={{ color: '#0F172A' }}>
              Source {sourceIndex + 1} <span style={{ color: '#94A3B8' }}>of {totalSources}</span>
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
            style={{ color: '#94A3B8' }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(15,23,42,0.04)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
          >
            <X size={14} strokeWidth={1.75} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-5">
          {/* Patient identity */}
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[14px] font-mono font-medium" style={{ color: '#0F172A' }}>{source.patient}</span>
            <RiskBadge level={source.riskLevel} />
          </div>
          <div className="text-[12px] mb-1" style={{ color: '#475569' }}>
            {source.clinician}
          </div>
          <div className="flex items-center gap-2 text-[11.5px] mb-5" style={{ color: '#94A3B8' }}>
            <span>{source.date}</span>
            <span style={{ color: '#CBD5E1' }}>·</span>
            <span>{source.cohort}</span>
          </div>

          {/* AI grounded callout */}
          <div
            className="rounded-[10px] p-3.5 mb-5"
            style={{
              backgroundColor: 'rgba(250,204,21,0.06)',
              border: '1px solid rgba(250,204,21,0.25)',
            }}
          >
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles size={11} strokeWidth={1.75} style={{ color: '#CA8A04' }} />
              <span className="text-[10px] font-medium uppercase tracking-[0.10em]" style={{ color: '#A16207' }}>
                AI grounded answer in this excerpt
              </span>
            </div>
            <p className="text-[12.5px] italic leading-relaxed" style={{ color: '#334155' }}>
              "{source.excerpt}"
            </p>
          </div>

          {/* Full note */}
          <div className="mb-5">
            <div className="flex items-center gap-1.5 mb-3">
              <FileText size={11} strokeWidth={1.75} style={{ color: '#94A3B8' }} />
              <span className="text-[10px] font-medium uppercase tracking-[0.10em]" style={{ color: '#94A3B8' }}>
                Full clinical note
              </span>
            </div>
            <HighlightedNote fullNote={source.fullNote} excerpt={source.excerpt} />
          </div>

          {/* Extracted signals */}
          <div className="mb-5">
            <div className="text-[10px] font-medium uppercase tracking-[0.10em] mb-2.5" style={{ color: '#94A3B8' }}>
              Extracted signals
            </div>
            <div className="flex flex-wrap gap-1.5">
              {source.signals.map(s => (
                <span
                  key={s}
                  className="px-2 py-0.5 rounded-full text-[11px] font-medium"
                  style={{ backgroundColor: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.18)', color: '#1D4ED8' }}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Disclaimer */}
          <div
            className="rounded-[8px] px-3 py-2.5 flex items-start gap-2 mb-1"
            style={{ backgroundColor: '#FAFAFB', border: '1px solid rgba(15,23,42,0.05)' }}
          >
            <AlertCircle size={11} strokeWidth={1.75} className="flex-shrink-0 mt-0.5" style={{ color: '#94A3B8' }} />
            <span className="text-[11px] italic leading-relaxed" style={{ color: '#94A3B8' }}>
              Source-backed grounding — synthetic demo data. Not a clinical diagnosis.
            </span>
          </div>
        </div>

        {/* Footer action */}
        <div className="px-5 py-3.5" style={{ borderTop: '1px solid rgba(15,23,42,0.05)' }}>
          <button
            onClick={() => { onClose(); navigate('patient-detail', source.patient); }}
            className="btn-primary w-full py-2.5 rounded-[10px] text-[12.5px] flex items-center justify-center gap-1.5"
          >
            Open {source.patient} profile
            <ArrowRight size={12} strokeWidth={2} />
          </button>
        </div>
      </div>
    </>
  );
}

function StructuredExtraction({ onCreated, navigate }: { onCreated: () => void; navigate: (p: PageId) => void }) {
  const [created, setCreated] = useState(false);
  const handle = () => { setCreated(true); onCreated(); };

  const fields = [
    { label: 'Symptoms', value: EXTRACTED.symptoms.join(', ') },
    { label: 'Anxiety trend', value: EXTRACTED.anxietyTrend, highlight: 'amber' },
    { label: 'Sleep quality', value: EXTRACTED.sleepQuality, highlight: 'amber' },
    { label: 'Medication', value: EXTRACTED.medicationAdherence },
    { label: 'Appointments', value: EXTRACTED.appointmentAdherence, highlight: 'red' },
  ];

  const tone: Record<string, { bg: string; border: string; color: string }> = {
    amber: { bg: 'rgba(245,158,11,0.05)', border: 'rgba(245,158,11,0.22)', color: '#92400E' },
    red: { bg: 'rgba(239,68,68,0.04)', border: 'rgba(239,68,68,0.20)', color: '#B91C1C' },
    none: { bg: '#FAFAFB', border: 'rgba(15,23,42,0.05)', color: '#334155' },
  };

  return (
    <div className="space-y-3 animate-slide-up">
      <div className="rounded-[10px] p-3.5" style={{ backgroundColor: '#FAFAFB', border: '1px solid rgba(15,23,42,0.05)' }}>
        <div className="text-[10px] font-medium uppercase tracking-[0.10em] mb-2" style={{ color: '#94A3B8' }}>Raw note</div>
        <p className="text-[12.5px] italic leading-relaxed" style={{ color: '#334155' }}>"{RAW_NOTE}"</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {fields.map(({ label, value, highlight }) => {
          const s = tone[highlight || 'none'];
          return (
            <div key={label} className="px-3 py-2.5 rounded-[9px]" style={{ backgroundColor: s.bg, border: `1px solid ${s.border}` }}>
              <div className="text-[10.5px] mb-0.5" style={{ color: '#94A3B8' }}>{label}</div>
              <div className="text-[12.5px] font-medium" style={{ color: s.color }}>{value}</div>
            </div>
          );
        })}
      </div>
      <div className="px-3 py-2.5 rounded-[9px]" style={{ backgroundColor: 'rgba(239,68,68,0.03)', border: '1px solid rgba(239,68,68,0.16)' }}>
        <div className="text-[10.5px] mb-1.5" style={{ color: '#94A3B8' }}>Risk flags</div>
        <div className="flex flex-wrap gap-1.5">
          {EXTRACTED.riskFlags.map(f => (
            <span key={f} className="px-2 py-0.5 rounded-full text-[10.5px] font-medium" style={{ backgroundColor: 'rgba(239,68,68,0.07)', color: '#B91C1C', border: '1px solid rgba(239,68,68,0.20)' }}>{f}</span>
          ))}
        </div>
      </div>
      <div className="px-3 py-2.5 rounded-[9px]" style={{ backgroundColor: 'rgba(16,185,129,0.03)', border: '1px solid rgba(16,185,129,0.16)' }}>
        <div className="text-[10.5px] mb-1.5" style={{ color: '#94A3B8' }}>Protective factors</div>
        <div className="flex flex-wrap gap-1.5">
          {EXTRACTED.protectiveFactors.map(f => (
            <span key={f} className="px-2 py-0.5 rounded-full text-[10.5px] font-medium" style={{ backgroundColor: 'rgba(16,185,129,0.07)', color: '#047857', border: '1px solid rgba(16,185,129,0.20)' }}>{f}</span>
          ))}
        </div>
      </div>
      <div className="px-3 py-2.5 rounded-[9px]" style={{ backgroundColor: 'rgba(59,130,246,0.04)', border: '1px solid rgba(59,130,246,0.18)' }}>
        <div className="text-[10.5px] mb-0.5" style={{ color: '#94A3B8' }}>Suggested cohort</div>
        <div className="text-[12.5px] font-medium" style={{ color: '#1D4ED8' }}>{EXTRACTED.suggestedCohort}</div>
      </div>
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <span className="text-[11px]" style={{ color: '#94A3B8' }}>Confidence</span>
          <span className="text-[10.5px] font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(16,185,129,0.06)', color: '#047857', border: '1px solid rgba(16,185,129,0.20)' }}>{EXTRACTED.confidence}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-20 rounded-full h-1" style={{ backgroundColor: 'rgba(15,23,42,0.05)' }}>
            <div className="h-1 rounded-full progress-bar" style={{ width: `${EXTRACTED.confidenceScore}%`, backgroundColor: '#10B981' }} />
          </div>
          <span className="text-[11px] font-medium" style={{ color: '#0F172A' }}>{EXTRACTED.confidenceScore}%</span>
        </div>
      </div>
      {!created ? (
        <button onClick={handle} className="btn-primary w-full py-2.5 rounded-[10px] text-[12.5px] flex items-center justify-center gap-1.5 mt-2">
          <Plus size={12.5} strokeWidth={2} />
          Create cohort from these signals
        </button>
      ) : (
        <div className="w-full py-2.5 rounded-[10px] text-[12.5px] font-medium flex items-center justify-between gap-2 animate-fade-in px-4 mt-2" style={{ backgroundColor: 'rgba(16,185,129,0.05)', color: '#047857', border: '1px solid rgba(16,185,129,0.20)' }}>
          <span className="flex items-center gap-2"><CheckCircle size={12.5} strokeWidth={2} /> Cohort created — 12 matching patients.</span>
          <button onClick={() => navigate('cohorts')} className="text-[11.5px] hover:underline">View →</button>
        </div>
      )}
    </div>
  );
}

function ConfidenceGauge({ level }: { level: 'low' | 'medium' | 'high' }) {
  const filled = level === 'low' ? 1 : level === 'medium' ? 2 : 3;
  const color = level === 'low' ? '#EF4444' : level === 'medium' ? '#F59E0B' : '#10B981';
  const heights = [6, 8, 10];
  return (
    <span className="inline-flex items-end gap-[2px] flex-shrink-0" style={{ height: 10 }}>
      {[0, 1, 2].map(i => (
        <span
          key={i}
          className="block rounded-[1px]"
          style={{
            width: '3.5px',
            height: heights[i],
            backgroundColor: i < filled ? color : 'rgba(15,23,42,0.10)',
          }}
        />
      ))}
    </span>
  );
}

function formatResponse(text: string) {
  return text.split('\n').map((line, i) => {
    if (line.startsWith('•')) {
      return (
        <li key={i} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed" style={{ color: '#334155' }}>
          <span className="mt-[9px] w-1 h-1 rounded-full flex-shrink-0" style={{ backgroundColor: '#3B82F6' }} />
          <span>{line.slice(1).trim()}</span>
        </li>
      );
    }
    if (line.trim() === '') return <div key={i} className="h-3" />;
    if (line.startsWith('Key findings:') || line.startsWith('Recommended action:') || line.startsWith('Confidence:') || line.startsWith('Operational insights:')) {
      return <div key={i} className="text-[13px] font-medium mt-1.5" style={{ color: '#0F172A' }}>{line}</div>;
    }
    if (line.startsWith('This output')) {
      return (
        <div key={i} className="flex items-start gap-2 mt-4">
          <AlertCircle size={11} strokeWidth={1.75} className="flex-shrink-0 mt-1" style={{ color: '#CBD5E1' }} />
          <span className="text-[11px] italic leading-relaxed" style={{ color: '#94A3B8' }}>{line}</span>
        </div>
      );
    }
    const confMatch = line.match(/^(Very high|High|Medium|Low)\s*—/);
    if (confMatch) {
      const word = confMatch[1].toLowerCase();
      const level: 'low' | 'medium' | 'high' = word === 'low' ? 'low' : word === 'medium' ? 'medium' : 'high';
      return (
        <p key={i} className="text-[13.5px] leading-relaxed flex items-center gap-2.5" style={{ color: '#334155' }}>
          <ConfidenceGauge level={level} />
          <span className="flex-1">{line}</span>
        </p>
      );
    }
    return <p key={i} className="text-[13.5px] leading-relaxed" style={{ color: '#334155' }}>{line}</p>;
  });
}

export default function AskMyData({ navigate, consumePendingQuery }: AskMyDataProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [openSource, setOpenSource] = useState<{ source: Source; index: number; total: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const streamRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-scroll to bottom on message updates
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  // Cleanup intervals on unmount
  useEffect(() => () => {
    if (streamRef.current) clearInterval(streamRef.current);
    if (stepRef.current) clearInterval(stepRef.current);
  }, []);

  // Consume any pending query passed from another page (e.g. Overview).
  // Reads + clears App-level ref atomically — so StrictMode's synthetic remount
  // sees an empty pending query on the second invocation and skips.
  // We defer sendMessage to the next macrotask so StrictMode's synthetic
  // cleanup of the interval-cleanup effect doesn't kill the timers we set.
  useEffect(() => {
    const q = consumePendingQuery?.()?.trim();
    if (q) setTimeout(() => sendMessage(q), 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-resize textarea
  const adjustTextarea = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 160) + 'px';
  }, []);

  useEffect(() => { adjustTextarea(); }, [input, adjustTextarea]);

  const updateMessage = (id: string, updater: (m: Message) => Message) => {
    setMessages(prev => prev.map(m => m.id === id ? updater(m) : m));
  };

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isProcessing) return;

    setInput('');
    setIsProcessing(true);

    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const assistantId = `a-${Date.now() + 1}`;
    const script = matchScript(trimmed);

    const effectiveScript: Script = script ?? {
      loadingSteps: ['Searching 250 indexed notes…', 'Looking for matching signals…'],
      response: GENERIC_RESPONSE,
      badges: [],
      sources: [],
    };

    const totalNotes = script === SCRIPTS.worseningAnxiety ? 37
      : script === SCRIPTS.dropoutRisk ? 21
      : script === SCRIPTS.compareCohorts ? 66
      : script === SCRIPTS.patientPregnancy ? 2
      : 0;

    const assistantMsg: Message = {
      id: assistantId,
      role: 'assistant',
      text: effectiveScript.response,
      displayedText: '',
      phase: 'loading',
      loadingStep: 0,
      loadingSteps: effectiveScript.loadingSteps,
      badges: effectiveScript.badges,
      sources: effectiveScript.sources,
      kind: effectiveScript.kind || (script ? undefined : 'generic'),
      totalNotes,
    };

    setMessages(prev => [...prev, userMsg, assistantMsg]);
    runFakeAI(assistantId, effectiveScript);
  };

  const runFakeAI = (assistantId: string, script: Script) => {
    // Variable per-step durations for realistic thinking feel (~5–6s total)
    const STEP_DURATIONS = [1700, 2100, 1800, 1600];
    let step = 0;

    const advance = () => {
      step++;
      if (step < script.loadingSteps.length) {
        updateMessage(assistantId, m => ({ ...m, loadingStep: step }));
        stepRef.current = setTimeout(advance, STEP_DURATIONS[step] ?? 1800) as unknown as ReturnType<typeof setInterval>;
      } else {
        updateMessage(assistantId, m => ({ ...m, phase: 'streaming', loadingStep: script.loadingSteps.length }));

        if (script.kind === 'structured') {
          setTimeout(() => {
            updateMessage(assistantId, m => ({ ...m, phase: 'done' }));
            setIsProcessing(false);
          }, 500);
          return;
        }

        const full = script.response;
        let i = 0;
        streamRef.current = setInterval(() => {
          i = Math.min(i + 6, full.length);
          updateMessage(assistantId, m => ({ ...m, displayedText: full.slice(0, i) }));
          if (i >= full.length) {
            if (streamRef.current) clearInterval(streamRef.current);
            updateMessage(assistantId, m => ({ ...m, phase: 'done' }));
            setIsProcessing(false);
          }
        }, 18);
      }
    };

    stepRef.current = setTimeout(advance, STEP_DURATIONS[0]) as unknown as ReturnType<typeof setInterval>;
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    sendMessage(input);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="flex h-full" style={{ backgroundColor: '#FAFAFB' }}>
      {openSource && (
        <SourcePanel
          source={openSource.source}
          sourceIndex={openSource.index}
          totalSources={openSource.total}
          onClose={() => setOpenSource(null)}
          navigate={navigate}
        />
      )}
      {/* Lightweight prompt sidebar */}
      <aside
        className="w-56 flex-shrink-0 flex flex-col px-4 py-5"
        style={{ borderRight: '1px solid rgba(15,23,42,0.06)' }}
      >
        <div className="flex items-center gap-1.5 mb-3 px-2">
          <Lightbulb size={12} strokeWidth={1.75} style={{ color: '#94A3B8' }} />
          <span className="text-[10.5px] font-medium uppercase tracking-[0.10em]" style={{ color: '#94A3B8' }}>
            Try asking
          </span>
        </div>
        <div className="space-y-1">
          {SUGGESTED_PROMPTS.map(p => (
            <button
              key={p}
              onClick={() => sendMessage(p)}
              disabled={isProcessing}
              className="w-full text-left px-2.5 py-2 rounded-[8px] text-[12px] leading-snug transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ color: '#475569' }}
              onMouseEnter={(e) => { if (!isProcessing) { e.currentTarget.style.backgroundColor = 'rgba(15,23,42,0.04)'; e.currentTarget.style.color = '#0F172A'; } }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#475569'; }}
            >
              {p}
            </button>
          ))}
        </div>

        {messages.length > 0 && (
          <div className="mt-6 pt-5" style={{ borderTop: '1px solid rgba(15,23,42,0.05)' }}>
            <div className="text-[10.5px] font-medium uppercase tracking-[0.10em] px-2 mb-3" style={{ color: '#94A3B8' }}>
              This conversation
            </div>
            <div className="space-y-1">
              {messages.filter(m => m.role === 'user').map(m => (
                <div
                  key={m.id}
                  className="px-2.5 py-1.5 rounded-[7px] text-[11.5px] truncate"
                  style={{ color: '#64748B', backgroundColor: 'rgba(15,23,42,0.025)' }}
                  title={m.text}
                >
                  {m.text}
                </div>
              ))}
            </div>
            <button
              onClick={() => setMessages([])}
              disabled={isProcessing}
              className="mt-3 w-full text-left px-2.5 py-1.5 rounded-[7px] text-[11.5px] transition-colors disabled:opacity-40"
              style={{ color: '#94A3B8' }}
              onMouseEnter={(e) => { if (!isProcessing) { e.currentTarget.style.color = '#0F172A'; } }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#94A3B8'; }}
            >
              + New conversation
            </button>
          </div>
        )}
      </aside>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Scrollable messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin min-h-0">
          {isEmpty ? (
            <div className="h-full flex flex-col items-center justify-center px-6 animate-fade-in">
              <div className="relative mb-6">
                <span className="absolute inset-0 rounded-2xl animate-ping opacity-30" style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.16) 0%, rgba(20,184,166,0.16) 100%)' }} />
                <div
                  className="relative w-14 h-14 rounded-2xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.10) 0%, rgba(20,184,166,0.10) 100%)' }}
                >
                  <MessageSquareText size={24} strokeWidth={1.5} style={{ color: '#3B82F6' }} />
                </div>
              </div>
              <h2 className="text-[22px] font-semibold tracking-tightest mb-2" style={{ color: '#0F172A' }}>
                Ask MyData
              </h2>
              <p className="text-[13.5px] max-w-md text-center leading-relaxed text-balance mb-8" style={{ color: '#64748B' }}>
                Query in natural language and get grounded answers traced back to source clinical notes.
              </p>
              <div className="grid grid-cols-2 gap-2 max-w-2xl w-full">
                {SUGGESTED_PROMPTS.slice(0, 4).map(p => (
                  <button
                    key={p}
                    onClick={() => sendMessage(p)}
                    className="text-left px-4 py-3 rounded-[12px] text-[12.5px] leading-snug transition-all duration-200 group"
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid rgba(15,23,42,0.06)',
                      color: '#334155',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(15,23,42,0.14)'; e.currentTarget.style.boxShadow = '0 6px 16px -6px rgba(15,23,42,0.08)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(15,23,42,0.06)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}
                  >
                    <span className="flex items-start gap-2">
                      <Sparkles size={11} strokeWidth={1.75} className="flex-shrink-0 mt-0.5" style={{ color: '#94A3B8' }} />
                      <span className="flex-1">{p}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto px-7 py-8 space-y-6 pb-32">
              {messages.map(msg => (
                msg.role === 'user' ? (
                  <div key={msg.id} className="flex justify-end animate-fade-in">
                    <div
                      className="max-w-[80%] px-4 py-2.5 rounded-[14px] rounded-tr-[4px] text-[13.5px] leading-relaxed"
                      style={{ backgroundColor: '#0F172A', color: '#F8FAFC' }}
                    >
                      {msg.text}
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="animate-fade-in">
                    {/* AI header */}
                    <div className="flex items-center gap-2 mb-3">
                      <div
                        className="w-6 h-6 rounded-[7px] flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #14B8A6 100%)' }}
                      >
                        <Sparkles size={11} strokeWidth={2} className="text-white" />
                      </div>
                      <span className="text-[12.5px] font-medium" style={{ color: '#0F172A' }}>MyData</span>
                    </div>

                    {/* Loading state */}
                    {msg.phase === 'loading' && msg.loadingSteps && (
                      <div className="space-y-2">
                        {msg.loadingSteps.map((step, i) => (
                          <div key={i} className={`flex items-center gap-2.5 text-[12.5px] transition-all duration-300 ${i <= (msg.loadingStep ?? 0) ? 'opacity-100' : 'opacity-30'}`}>
                            {i < (msg.loadingStep ?? 0) ? (
                              <CheckCircle size={12} strokeWidth={2} style={{ color: '#10B981' }} className="flex-shrink-0" />
                            ) : i === (msg.loadingStep ?? 0) ? (
                              <Loader2 size={12} strokeWidth={2} className="animate-spin flex-shrink-0" style={{ color: '#3B82F6' }} />
                            ) : (
                              <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ border: '1px solid rgba(15,23,42,0.10)' }} />
                            )}
                            <span style={{ color: i <= (msg.loadingStep ?? 0) ? '#334155' : '#94A3B8' }}>{step}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Structured-note response */}
                    {msg.kind === 'structured' && (msg.phase === 'streaming' || msg.phase === 'done') && (
                      <StructuredExtraction
                        onCreated={() => {}}
                        navigate={navigate}
                      />
                    )}

                    {/* Streaming / final text */}
                    {msg.kind !== 'structured' && (msg.phase === 'streaming' || msg.phase === 'done') && (
                      <div className={msg.phase === 'streaming' ? 'typing-cursor' : ''}>
                        <ul className="space-y-1 list-none">
                          {formatResponse(msg.displayedText || msg.text)}
                        </ul>
                      </div>
                    )}

                    {/* Sources */}
                    {msg.phase === 'done' && msg.sources && msg.sources.length > 0 && (
                      <div className="mt-5 space-y-2 animate-slide-up">
                        <div className="flex items-center gap-1.5">
                          <BookOpen size={11} strokeWidth={1.75} style={{ color: '#94A3B8' }} />
                          <span className="text-[10px] font-medium uppercase tracking-[0.10em]" style={{ color: '#94A3B8' }}>
                            Sources — grounded in {msg.totalNotes || msg.sources.length} notes
                          </span>
                        </div>
                        {msg.sources.map((s, i) => (
                          <SourceCardComponent
                            key={i}
                            source={s}
                            index={i}
                            onOpen={src => setOpenSource({ source: src, index: i, total: msg.sources!.length })}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )
              ))}

            </div>
          )}
        </div>

        {/* Input bar — sits in normal flow at bottom of chat column */}
        <div className="flex-shrink-0 relative">
          {/* Fade gradient above */}
          <div
            className="absolute -top-10 left-0 right-0 h-10 pointer-events-none"
            style={{ background: 'linear-gradient(180deg, rgba(250,250,251,0) 0%, #FAFAFB 100%)' }}
          />
          <div className="pb-6 pt-2 px-7" style={{ backgroundColor: '#FAFAFB' }}>
            <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
              <div
                className="relative rounded-[14px] transition-all duration-200"
                style={{
                  backgroundColor: '#FFFFFF',
                  border: `1px solid ${isFocused ? 'rgba(59,130,246,0.40)' : 'rgba(15,23,42,0.08)'}`,
                  boxShadow: isFocused
                    ? '0 0 0 4px rgba(59,130,246,0.10), 0 8px 24px -8px rgba(15,23,42,0.08)'
                    : '0 4px 16px -8px rgba(15,23,42,0.10), 0 1px 2px rgba(15,23,42,0.04)',
                }}
              >
                <div className="flex items-end gap-2 px-4 py-3">
                  <Sparkles size={14} strokeWidth={1.75} style={{ color: isFocused ? '#3B82F6' : '#94A3B8' }} className="flex-shrink-0 mb-1 transition-colors" />
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKey}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder="Ask anything about your clinical notes…"
                    rows={1}
                    disabled={isProcessing}
                    className="flex-1 resize-none bg-transparent text-[13.5px] leading-[1.55] focus:outline-none placeholder:text-slate-400 disabled:opacity-50"
                    style={{ color: '#0F172A', maxHeight: 160 }}
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || isProcessing}
                    className="w-8 h-8 rounded-[8px] flex items-center justify-center transition-all duration-200 flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: input.trim() && !isProcessing ? '#0F172A' : 'rgba(15,23,42,0.06)',
                      color: input.trim() && !isProcessing ? '#FFFFFF' : '#94A3B8',
                    }}
                  >
                    {isProcessing
                      ? <Loader2 size={13} strokeWidth={2} className="animate-spin" />
                      : <ArrowUp size={13} strokeWidth={2.25} />
                    }
                  </button>
                </div>
              </div>
              <div className="text-center mt-2 text-[10.5px]" style={{ color: '#94A3B8' }}>
                MyData grounds answers in source notes. Output is for clinical review — not automated diagnosis.
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
