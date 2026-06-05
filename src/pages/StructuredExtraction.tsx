import { useState, useEffect } from 'react';
import {
  AlertTriangle, Plus, Activity, TrendingUp,
  Heart, ArrowRight, Sparkles, Target, FileText, CheckCircle,
  type LucideIcon
} from 'lucide-react';
import { RiskBadge } from '../components/ui/Badge';
import type { RiskLevel } from '../types';

type SignalType = 'symptom' | 'risk' | 'adherence' | 'protective';

interface NoteSegment {
  text: string;
  type?: SignalType;
}

interface ClinicalTrend {
  label: string;
  value: string;
  severity: 'normal' | 'caution' | 'critical' | 'positive';
}

interface SampleNote {
  id: string;
  patientId: string;
  date: string;
  clinician: string;
  cohort: string;
  riskLevel: RiskLevel;
  segments: NoteSegment[];
  keySymptoms: string[];
  clinicalTrends: ClinicalTrend[];
  riskIndicators: string[];
  protectiveFactors: string[];
  suggestedFollowUp: string;
  confidenceScore: number;
  confidenceLabel: string;
}

const HIGHLIGHT: Record<SignalType, { bg: string; underline: string; label: string; color: string }> = {
  symptom:    { bg: 'rgba(59,130,246,0.07)', underline: 'rgba(59,130,246,0.40)', color: '#1D4ED8', label: 'Symptom' },
  risk:       { bg: 'rgba(239,68,68,0.05)',  underline: 'rgba(239,68,68,0.40)',  color: '#B91C1C', label: 'Risk' },
  adherence:  { bg: 'rgba(245,158,11,0.07)', underline: 'rgba(245,158,11,0.45)', color: '#B45309', label: 'Adherence' },
  protective: { bg: 'rgba(16,185,129,0.06)', underline: 'rgba(16,185,129,0.40)', color: '#047857', label: 'Protective' },
};

const SEVERITY_COLOR: Record<ClinicalTrend['severity'], { dot: string; text: string }> = {
  normal:   { dot: '#94A3B8', text: '#475569' },
  positive: { dot: '#10B981', text: '#047857' },
  caution:  { dot: '#F59E0B', text: '#B45309' },
  critical: { dot: '#EF4444', text: '#B91C1C' },
};

const SAMPLE_NOTES: SampleNote[] = [
  {
    id: 'n1',
    patientId: 'PT-1021',
    date: 'Apr 22, 2026',
    clinician: 'Dr. Emily Carter',
    cohort: 'Anxiety Therapy',
    riskLevel: 'high',
    segments: [
      { text: 'Patient reports ' },
      { text: 'panic episodes', type: 'symptom' },
      { text: ' increasing from weekly to nearly daily, especially at night. ' },
      { text: 'Sleep reduced to 3–4 hours', type: 'symptom' },
      { text: '. Expresses significant distress and difficulty functioning at work. She ' },
      { text: 'missed two therapy sessions', type: 'risk' },
      { text: ' last month due to feeling overwhelmed. Medication reported as ' },
      { text: 'inconsistently taken', type: 'adherence' },
      { text: ' — forgets doses during high-stress periods. Patient remains motivated to improve and identifies ' },
      { text: 'strong partner support', type: 'protective' },
      { text: ' at home. Risk level elevated; care coordinator alerted.' },
    ],
    keySymptoms: ['Panic episodes', 'Sleep disruption', 'Concentration difficulty', 'Functional impairment'],
    clinicalTrends: [
      { label: 'Anxiety', value: 'Significantly worsening', severity: 'critical' },
      { label: 'Sleep quality', value: 'Severely disrupted', severity: 'critical' },
      { label: 'Medication adherence', value: 'Inconsistent', severity: 'caution' },
      { label: 'Appointment attendance', value: '2 sessions missed', severity: 'critical' },
    ],
    riskIndicators: ['Rising anxiety', 'Appointment disengagement', 'Functional impairment'],
    protectiveFactors: ['Strong partner support', 'Treatment motivation'],
    suggestedFollowUp: 'Escalate to clinical supervisor; proactive outreach before next visit',
    confidenceScore: 97,
    confidenceLabel: 'Very high',
  },
  {
    id: 'n2',
    patientId: 'PT-1003',
    date: 'Apr 15, 2026',
    clinician: 'Priya Shah, PMHNP',
    cohort: 'Postpartum Mental Health',
    riskLevel: 'medium',
    segments: [
      { text: 'Session focused on ' },
      { text: 'postpartum mood changes', type: 'symptom' },
      { text: '. Patient tearful, reports ' },
      { text: 'difficulty bonding with infant', type: 'symptom' },
      { text: ', ' },
      { text: 'poor appetite', type: 'symptom' },
      { text: ', and ' },
      { text: 'nighttime anxiety spikes', type: 'symptom' },
      { text: '. ' },
      { text: 'Sleep broken into 1–2 hour segments', type: 'symptom' },
      { text: ' due to infant care and anxiety. ' },
      { text: 'Partner supportive', type: 'protective' },
      { text: ' but also fatigued. ' },
      { text: 'Medication consistent', type: 'protective' },
      { text: '. Patient engaged and asking for coping tools. No safety concerns at this time. Follow-up scheduled for two weeks.' },
    ],
    keySymptoms: ['Postpartum mood changes', 'Appetite changes', 'Nighttime anxiety', 'Sleep disruption'],
    clinicalTrends: [
      { label: 'Anxiety', value: 'Worsening', severity: 'caution' },
      { label: 'Sleep quality', value: 'Severely disrupted', severity: 'critical' },
      { label: 'Medication adherence', value: 'Consistent', severity: 'positive' },
      { label: 'Appointment attendance', value: 'Consistent', severity: 'positive' },
    ],
    riskIndicators: ['Postpartum mood risk', 'Sleep deterioration'],
    protectiveFactors: ['Partner support', 'Treatment motivation', 'Medication adherence'],
    suggestedFollowUp: 'Sleep-focused intervention; follow-up in 2 weeks',
    confidenceScore: 93,
    confidenceLabel: 'High',
  },
  {
    id: 'n3',
    patientId: 'PT-1058',
    date: 'May 1, 2026',
    clinician: 'Chloe Martin, LCSW',
    cohort: 'Depression Therapy',
    riskLevel: 'high',
    segments: [
      { text: 'Patient ' },
      { text: 'missed appointment', type: 'risk' },
      { text: ' without notice. Follow-up call attempted twice. Patient responded by text: "not ready to come in." Has not rescheduled after missing last month\'s appointment as well. Prior notes document increasing ' },
      { text: 'overwhelm', type: 'symptom' },
      { text: ', ' },
      { text: 'difficulty maintaining routines', type: 'symptom' },
      { text: ', and ' },
      { text: 'inconsistent medication', type: 'adherence' },
      { text: '. ' },
      { text: 'Dropout risk elevated', type: 'risk' },
      { text: '. Care team alerted. Barrier assessment recommended before outreach.' },
    ],
    keySymptoms: ['Emotional overwhelm', 'Routine disruption', 'Avoidance behavior'],
    clinicalTrends: [
      { label: 'Anxiety', value: 'Worsening', severity: 'caution' },
      { label: 'Depression', value: 'Worsening', severity: 'critical' },
      { label: 'Medication adherence', value: 'Inconsistent', severity: 'caution' },
      { label: 'Appointment attendance', value: 'Multiple missed', severity: 'critical' },
    ],
    riskIndicators: ['Dropout risk', 'Disengagement', 'Medication non-adherence'],
    protectiveFactors: [],
    suggestedFollowUp: 'Proactive outreach within 48 hours; barrier assessment',
    confidenceScore: 91,
    confidenceLabel: 'High',
  },
];

function HighlightSpan({ children, type }: { children: React.ReactNode; type: SignalType }) {
  const s = HIGHLIGHT[type];
  return (
    <span
      className="rounded-[2px] px-[1px] transition-colors"
      style={{
        backgroundColor: s.bg,
        boxShadow: `inset 0 -2px 0 ${s.underline}`,
      }}
    >
      {children}
    </span>
  );
}

function Meta({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <div className="text-[9.5px] font-medium uppercase tracking-[0.10em] mb-1" style={{ color: '#94A3B8' }}>
        {label}
      </div>
      <div className={`text-[12px] truncate ${mono ? 'font-mono' : ''}`} style={{ color: '#0F172A' }}>
        {value}
      </div>
    </div>
  );
}

function Section({
  icon: Icon, label, color, count, delay, children,
}: {
  icon: LucideIcon;
  label: string;
  color: string;
  count?: number;
  delay: number;
  children: React.ReactNode;
}) {
  return (
    <div className="animate-slide-up" style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}>
      <div className="flex items-center gap-2 mb-2.5">
        <div className="w-5 h-5 rounded-[6px] flex items-center justify-center" style={{ backgroundColor: `${color}14` }}>
          <Icon size={11} strokeWidth={1.75} style={{ color }} />
        </div>
        <span className="text-[10.5px] font-medium uppercase tracking-[0.10em]" style={{ color: '#475569' }}>
          {label}
        </span>
        {count !== undefined && (
          <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(15,23,42,0.04)', color: '#64748B' }}>{count}</span>
        )}
      </div>
      <div className="pl-7">{children}</div>
    </div>
  );
}

function Pills({ items, color, bg, border }: { items: string[]; color: string; bg: string; border: string }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map(item => (
        <span
          key={item}
          className="px-2 py-0.5 rounded-full text-[11px] font-medium"
          style={{ backgroundColor: bg, border: `1px solid ${border}`, color, letterSpacing: '-0.005em' }}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

function TrendsList({ trends }: { trends: ClinicalTrend[] }) {
  return (
    <div className="space-y-1.5">
      {trends.map(t => {
        const c = SEVERITY_COLOR[t.severity];
        return (
          <div key={t.label} className="flex items-center justify-between py-1">
            <span className="text-[12px]" style={{ color: '#64748B' }}>{t.label}</span>
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-medium" style={{ color: c.text }}>{t.value}</span>
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.dot }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ExtractingIndicator() {
  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
      <div className="relative w-9 h-9 mb-3">
        <span className="absolute inset-0 rounded-full animate-ping" style={{ backgroundColor: 'rgba(59,130,246,0.18)' }} />
        <span className="absolute inset-0 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(59,130,246,0.10)' }}>
          <Sparkles size={13} strokeWidth={1.75} style={{ color: '#3B82F6' }} />
        </span>
      </div>
      <div className="text-[12px] font-medium" style={{ color: '#0F172A' }}>Extracting signals…</div>
      <div className="text-[11px] mt-1" style={{ color: '#94A3B8' }}>Identifying patterns in clinical documentation</div>
    </div>
  );
}

export default function StructuredExtraction() {
  const [selectedId, setSelectedId] = useState(SAMPLE_NOTES[0].id);
  const [cohortCreated, setCohortCreated] = useState<Record<string, boolean>>({});
  const [extracting, setExtracting] = useState(false);

  const selected = SAMPLE_NOTES.find(n => n.id === selectedId) ?? SAMPLE_NOTES[0];

  useEffect(() => {
    setExtracting(true);
    const t = setTimeout(() => setExtracting(false), 900);
    return () => clearTimeout(t);
  }, [selectedId]);

  const handleCohort = () => setCohortCreated(p => ({ ...p, [selectedId]: true }));

  return (
    <div className="px-8 py-8 h-full flex flex-col">
      {/* Header */}
      <div className="mb-5 flex items-start justify-between">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tightest" style={{ color: '#0F172A' }}>Structured Extraction</h1>
          <p className="text-[13px] mt-1" style={{ color: '#64748B' }}>
            Transform free-text clinical notes into structured operational signals.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {SAMPLE_NOTES.map(n => {
            const active = selectedId === n.id;
            return (
              <button
                key={n.id}
                onClick={() => setSelectedId(n.id)}
                className="px-3 py-1.5 rounded-[9px] text-[11.5px] font-medium transition-all"
                style={{
                  backgroundColor: active ? '#0F172A' : '#FFFFFF',
                  color: active ? '#F1F5F9' : '#475569',
                  border: active ? '1px solid #0F172A' : '1px solid rgba(15,23,42,0.08)',
                }}
              >
                {n.patientId} <span style={{ opacity: 0.6 }}>· {n.date.split(',')[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-panel split */}
      <div className="flex gap-4 flex-1 min-h-0">
        {/* LEFT: Raw note */}
        <div className="w-5/12 flex flex-col">
          <div className="card flex-1 overflow-hidden flex flex-col">
            {/* Panel header */}
            <div className="px-4 py-3 flex items-center gap-2 flex-shrink-0" style={{ borderBottom: '1px solid rgba(15,23,42,0.05)' }}>
              <FileText size={12} strokeWidth={1.75} style={{ color: '#94A3B8' }} />
              <span className="text-[10px] font-medium uppercase tracking-[0.10em]" style={{ color: '#94A3B8' }}>Raw clinical note</span>
              <div className="ml-auto">
                <RiskBadge level={selected.riskLevel} />
              </div>
            </div>

            {/* Metadata strip */}
            <div
              className="grid grid-cols-4 gap-4 px-4 py-3"
              style={{ borderBottom: '1px solid rgba(15,23,42,0.05)', backgroundColor: '#FAFAFB' }}
              key={selected.id}
            >
              <Meta label="Patient" value={selected.patientId} mono />
              <Meta label="Clinician" value={selected.clinician} />
              <Meta label="Date" value={selected.date} />
              <Meta label="Cohort" value={selected.cohort} />
            </div>

            {/* Note body */}
            <div className="p-5 flex-1 overflow-y-auto scrollbar-thin">
              <p className="text-[13.5px] leading-[1.85]" style={{ color: '#1F2937' }} key={selected.id + '-body'}>
                {selected.segments.map((seg, i) =>
                  seg.type
                    ? <HighlightSpan key={i} type={seg.type}>{seg.text}</HighlightSpan>
                    : <span key={i}>{seg.text}</span>
                )}
              </p>
            </div>

            {/* Legend footer */}
            <div className="px-4 py-2.5 flex items-center gap-3 flex-wrap flex-shrink-0" style={{ borderTop: '1px solid rgba(15,23,42,0.05)', backgroundColor: '#FAFAFB' }}>
              {(Object.keys(HIGHLIGHT) as SignalType[]).map(type => (
                <div key={type} className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-1 rounded-[1px]"
                    style={{ backgroundColor: HIGHLIGHT[type].underline }}
                  />
                  <span className="text-[10px]" style={{ color: '#94A3B8' }}>{HIGHLIGHT[type].label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: Structured output */}
        <div className="flex-1 flex flex-col">
          <div className="card flex-1 overflow-hidden flex flex-col">
            {/* Panel header */}
            <div className="px-4 py-3 flex items-center gap-2 flex-shrink-0" style={{ borderBottom: '1px solid rgba(15,23,42,0.05)' }}>
              <div className="w-4 h-4 rounded-[5px] flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #14B8A6 100%)' }}>
                <Sparkles size={9} strokeWidth={2.25} className="text-white" />
              </div>
              <span className="text-[10px] font-medium uppercase tracking-[0.10em]" style={{ color: '#0F172A' }}>AI Extraction</span>
              <div className="ml-auto">
                <div
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.20)' }}
                >
                  <span className="relative flex w-1.5 h-1.5">
                    {!extracting && <span className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping" style={{ backgroundColor: '#34D399' }} />}
                    <span className="relative inline-flex rounded-full w-1.5 h-1.5" style={{ backgroundColor: '#10B981' }} />
                  </span>
                  <span className="text-[10.5px] font-medium" style={{ color: '#047857' }}>
                    {extracting ? 'Extracting' : `${selected.confidenceScore}% · ${selected.confidenceLabel}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 flex-1 overflow-y-auto scrollbar-thin">
              {extracting ? (
                <ExtractingIndicator />
              ) : (
                <div key={selected.id} className="space-y-5">
                  <Section icon={Activity} label="Key signals" color="#3B82F6" count={selected.keySymptoms.length} delay={0}>
                    <Pills items={selected.keySymptoms} color="#1D4ED8" bg="rgba(59,130,246,0.06)" border="rgba(59,130,246,0.20)" />
                  </Section>

                  <Section icon={TrendingUp} label="Clinical trends" color="#8B5CF6" delay={90}>
                    <TrendsList trends={selected.clinicalTrends} />
                  </Section>

                  <Section icon={AlertTriangle} label="Risk indicators" color="#EF4444" count={selected.riskIndicators.length} delay={180}>
                    {selected.riskIndicators.length > 0 ? (
                      <Pills items={selected.riskIndicators} color="#B91C1C" bg="rgba(239,68,68,0.05)" border="rgba(239,68,68,0.20)" />
                    ) : (
                      <span className="text-[12px] italic" style={{ color: '#94A3B8' }}>None identified.</span>
                    )}
                  </Section>

                  <Section icon={Heart} label="Protective factors" color="#10B981" count={selected.protectiveFactors.length} delay={270}>
                    {selected.protectiveFactors.length > 0 ? (
                      <Pills items={selected.protectiveFactors} color="#047857" bg="rgba(16,185,129,0.06)" border="rgba(16,185,129,0.20)" />
                    ) : (
                      <span className="text-[12px] italic" style={{ color: '#94A3B8' }}>None documented in this note.</span>
                    )}
                  </Section>

                  <Section icon={Target} label="Suggested follow-up" color="#0F766E" delay={360}>
                    <div
                      className="p-3 rounded-[10px] flex items-start gap-2.5"
                      style={{ backgroundColor: 'rgba(20,184,166,0.04)', border: '1px solid rgba(20,184,166,0.18)' }}
                    >
                      <ArrowRight size={12} strokeWidth={1.75} style={{ color: '#0F766E' }} className="flex-shrink-0 mt-0.5" />
                      <p className="text-[12.5px] leading-relaxed" style={{ color: '#0F4E45' }}>{selected.suggestedFollowUp}</p>
                    </div>
                  </Section>
                </div>
              )}
            </div>

            {/* Footer action */}
            <div className="px-5 py-3.5 flex-shrink-0" style={{ borderTop: '1px solid rgba(15,23,42,0.05)' }}>
              {!cohortCreated[selectedId] ? (
                <button onClick={handleCohort} className="btn-primary w-full py-2.5 rounded-[10px] text-[12.5px] flex items-center justify-center gap-1.5">
                  <Plus size={12.5} strokeWidth={2} />
                  Create cohort from these signals
                </button>
              ) : (
                <div className="w-full py-2.5 rounded-[10px] text-[12.5px] font-medium flex items-center justify-center gap-2 animate-fade-in"
                  style={{ backgroundColor: 'rgba(16,185,129,0.05)', color: '#047857', border: '1px solid rgba(16,185,129,0.20)' }}>
                  <CheckCircle size={12.5} strokeWidth={2} />
                  Cohort created — 12 matching patients identified.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
