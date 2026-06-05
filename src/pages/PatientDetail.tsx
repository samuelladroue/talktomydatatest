import { ArrowLeft, AlertTriangle, Sparkles, type LucideIcon } from 'lucide-react';
import { PATIENTS, PT1021_NOTES } from '../data';
import { RiskBadge, TrendBadge } from '../components/ui/Badge';
import type { PageId } from '../types';

interface PatientDetailProps {
  patientId: string;
  navigate: (page: PageId, patientId?: string) => void;
}

const TAG_STYLES: Record<string, { bg: string; border: string; color: string }> = {
  'Anxiety': { bg: 'rgba(59,130,246,0.06)', border: 'rgba(59,130,246,0.20)', color: '#1D4ED8' },
  'Sleep': { bg: 'rgba(139,92,246,0.06)', border: 'rgba(139,92,246,0.20)', color: '#6D28D9' },
  'Panic': { bg: 'rgba(239,68,68,0.06)', border: 'rgba(239,68,68,0.20)', color: '#B91C1C' },
  'High Risk': { bg: 'rgba(239,68,68,0.06)', border: 'rgba(239,68,68,0.20)', color: '#B91C1C' },
  'Rising Acuity': { bg: 'rgba(249,115,22,0.06)', border: 'rgba(249,115,22,0.20)', color: '#C2410C' },
  'Follow-up': { bg: 'rgba(20,184,166,0.06)', border: 'rgba(20,184,166,0.20)', color: '#0F766E' },
  'Stress': { bg: 'rgba(244,63,94,0.06)', border: 'rgba(244,63,94,0.18)', color: '#BE123C' },
};

const RISK_BAR: Record<string, string> = {
  medium: '#F59E0B',
  high: '#EF4444',
  critical: '#8B5CF6',
  low: '#10B981',
};

function SectionHeader({
  icon: Icon, label, right,
}: {
  icon?: LucideIcon;
  label: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 mb-4">
      {Icon && (
        <div className="w-5 h-5 rounded-[6px] flex items-center justify-center" style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.10) 0%, rgba(20,184,166,0.10) 100%)' }}>
          <Icon size={11} strokeWidth={2} style={{ color: '#3B82F6' }} />
        </div>
      )}
      <h2 className="text-[14px] font-medium" style={{ color: '#0F172A', letterSpacing: '-0.012em' }}>{label}</h2>
      {right && <div className="ml-auto text-[11.5px]" style={{ color: '#94A3B8' }}>{right}</div>}
    </div>
  );
}

function Divider() {
  return <div className="h-px" style={{ backgroundColor: 'rgba(15,23,42,0.06)' }} />;
}

export default function PatientDetail({ patientId, navigate }: PatientDetailProps) {
  const patient = PATIENTS.find(p => p.id === patientId) ?? PATIENTS[20];

  const displayPatient = patientId === 'PT-1021' ? {
    id: 'PT-1021',
    name: 'Aria Harris',
    age: 32,
    cohort: 'Anxiety Therapy',
    clinician: 'Dr. Emily Carter',
    riskLevel: 'critical' as const,
    acuityTrend: 'worsening' as const,
    themes: ['anxiety escalation', 'panic episodes', 'sleep disruption', 'work stress'],
    lastVisit: 'May 7, 2026',
    engagementLevel: 'medium' as const,
    noteCount: 4,
    suggestedAction: 'Escalate to clinical supervisor; proactive outreach before next visit',
  } : patient;

  const notes = PT1021_NOTES;

  const progression = [
    { label: 'Mar', desc: 'Stable — medium risk', color: '#F59E0B' },
    { label: 'Apr 8', desc: 'Escalating — high risk', color: '#F97316' },
    { label: 'Apr 22', desc: 'Near-daily panic — critical', color: '#EF4444' },
    { label: 'May 7', desc: 'Cautiously stable', color: '#EF4444' },
  ];

  const nextSteps = [
    'Review before next scheduled visit',
    'Escalate to clinical supervisor',
    'Sleep-focused intervention consult',
    'Medication barrier assessment',
  ];

  return (
    <div className="px-8 py-8 max-w-3xl mx-auto">
      {/* Back */}
      <button
        onClick={() => navigate('clinical-notes')}
        className="flex items-center gap-1.5 text-[12.5px] mb-6 group transition-colors"
        style={{ color: '#94A3B8' }}
        onMouseEnter={(e) => { e.currentTarget.style.color = '#0F172A'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = '#94A3B8'; }}
      >
        <ArrowLeft size={13} strokeWidth={1.75} className="group-hover:-translate-x-0.5 transition-transform" />
        Back to notes
      </button>

      {/* Identity — no card */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2 flex-wrap">
          <h1 className="text-[26px] font-semibold tracking-tightest leading-none" style={{ color: '#0F172A' }}>
            {displayPatient.name}
          </h1>
          <span className="font-mono text-[13px]" style={{ color: '#94A3B8' }}>{displayPatient.id}</span>
          <RiskBadge level={displayPatient.riskLevel} />
          <TrendBadge trend={displayPatient.acuityTrend} />
        </div>
        <div className="text-[12.5px]" style={{ color: '#64748B' }}>
          Age {displayPatient.age}
          <span className="mx-2" style={{ color: '#CBD5E1' }}>·</span>
          {displayPatient.cohort}
          <span className="mx-2" style={{ color: '#CBD5E1' }}>·</span>
          {displayPatient.clinician}
          <span className="mx-2" style={{ color: '#CBD5E1' }}>·</span>
          Last visit {displayPatient.lastVisit}
        </div>
      </div>

      {/* Suggested action — only meaningful callout */}
      <div
        className="rounded-[10px] px-3.5 py-2.5 flex items-start gap-2.5 mb-8"
        style={{ backgroundColor: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.22)' }}
      >
        <AlertTriangle size={13} strokeWidth={1.75} className="flex-shrink-0 mt-0.5" style={{ color: '#D97706' }} />
        <div className="text-[12.5px] leading-relaxed">
          <span className="font-medium" style={{ color: '#92400E' }}>Suggested action: </span>
          <span style={{ color: '#92400E' }}>{displayPatient.suggestedAction}</span>
        </div>
      </div>

      <Divider />

      {/* AI Clinical Summary */}
      <section className="py-7">
        <SectionHeader
          icon={Sparkles}
          label="AI Clinical Summary"
          right="Grounded in 4 notes"
        />
        <p className="text-[13.5px] leading-relaxed text-balance" style={{ color: '#334155' }}>
          <span className="font-mono text-[12.5px] font-medium" style={{ color: '#0F172A' }}>{displayPatient.id}</span> shows a worsening anxiety pattern over the last 60 days,
          with panic episodes increasing from weekly to near-daily and sleep declining to 3–4 hours per night.
          Two therapy sessions were missed in the last 30 days. Medication adherence is inconsistent, particularly
          during high-stress periods. The patient remains motivated to improve and identifies strong partner support
          as a key protective factor.
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {displayPatient.themes.map(t => (
            <span
              key={t}
              className="px-2 py-0.5 rounded-full text-[10.5px] font-medium"
              style={{ backgroundColor: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.18)', color: '#1D4ED8' }}
            >
              {t}
            </span>
          ))}
        </div>
      </section>

      <Divider />

      {/* Acuity progression */}
      <section className="py-7">
        <SectionHeader label="Acuity progression" />
        <div className="space-y-2.5">
          {progression.map(({ label, desc, color }) => (
            <div key={label} className="flex items-baseline gap-3">
              <span className="w-2 h-2 rounded-full flex-shrink-0 translate-y-[3px]" style={{ backgroundColor: color }} />
              <span className="text-[12.5px] font-medium w-16 flex-shrink-0" style={{ color: '#0F172A' }}>{label}</span>
              <span className="text-[12.5px]" style={{ color: '#64748B' }}>{desc}</span>
            </div>
          ))}
        </div>
      </section>

      <Divider />

      {/* Clinical notes */}
      <section className="py-7">
        <SectionHeader label="Clinical notes" right={`${notes.length} notes`} />
        <div className="space-y-6">
          {notes.map((note, i) => (
            <div
              key={i}
              className="pl-4"
              style={{ borderLeft: `2px solid ${RISK_BAR[note.riskLevel]}` }}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[11.5px] font-medium" style={{ color: '#0F172A' }}>{note.date}</span>
                <span style={{ color: '#CBD5E1' }}>·</span>
                <span className="text-[11.5px]" style={{ color: '#94A3B8' }}>{note.clinician}</span>
                <div className="ml-auto">
                  <RiskBadge level={note.riskLevel} />
                </div>
              </div>
              <p className="text-[12.5px] leading-relaxed italic mb-2" style={{ color: '#475569' }}>"{note.excerpt}"</p>
              <div className="flex flex-wrap gap-1.5">
                {note.tags.map(tag => {
                  const s = TAG_STYLES[tag] || { bg: 'rgba(100,116,139,0.06)', border: 'rgba(100,116,139,0.16)', color: '#475569' };
                  return (
                    <span key={tag} className="px-1.5 py-0.5 rounded text-[10.5px] font-medium" style={{ backgroundColor: s.bg, border: `1px solid ${s.border}`, color: s.color }}>
                      {tag}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <Divider />

      {/* Recommended next steps */}
      <section className="py-7">
        <SectionHeader label="Recommended next steps" />
        <ol className="space-y-2">
          {nextSteps.map((step, i) => (
            <li key={step} className="flex items-baseline gap-3">
              <span className="text-[11px] font-mono w-4 flex-shrink-0" style={{ color: '#94A3B8' }}>0{i + 1}</span>
              <span className="text-[13px] leading-relaxed" style={{ color: '#334155' }}>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-2 text-[11px]" style={{ color: '#94A3B8' }}>
        Operational insight — not automated diagnosis. For clinical review only.
      </div>
    </div>
  );
}
