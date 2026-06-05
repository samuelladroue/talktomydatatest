import { useState } from 'react';
import { Users, FileText, ChevronRight, ArrowUpRight, Plus } from 'lucide-react';
import { COHORTS, PATIENTS } from '../data';
import { RiskBadge, TrendBadge } from '../components/ui/Badge';
import type { PageId } from '../types';

interface CohortsProps {
  navigate: (page: PageId, patientId?: string) => void;
}

const TREND_ICON: Record<string, string> = {
  improving: '↑',
  stable: '→',
  worsening: '↓',
};

const TREND_COLOR: Record<string, string> = {
  improving: '#059669',
  stable: '#64748B',
  worsening: '#DC2626',
};

const COHORT_ACCENT: Record<string, { bg: string; color: string; border: string }> = {
  'cohort-1': { bg: 'rgba(59,130,246,0.06)', color: '#1D4ED8', border: 'rgba(59,130,246,0.20)' },
  'cohort-2': { bg: 'rgba(139,92,246,0.06)', color: '#6D28D9', border: 'rgba(139,92,246,0.20)' },
  'cohort-3': { bg: 'rgba(245,158,11,0.07)', color: '#B45309', border: 'rgba(245,158,11,0.22)' },
  'cohort-4': { bg: 'rgba(239,68,68,0.06)', color: '#B91C1C', border: 'rgba(239,68,68,0.20)' },
  'cohort-5': { bg: 'rgba(16,185,129,0.06)', color: '#047857', border: 'rgba(16,185,129,0.20)' },
};

export default function Cohorts({ navigate }: CohortsProps) {
  const [selectedCohort, setSelectedCohort] = useState<string | null>(null);

  const cohortPatients = (cohortName: string) =>
    PATIENTS.filter(p =>
      cohortName === 'Rising Anxiety + Sleep Disruption'
        ? p.themes.some(t => t.includes('anxiety') || t.includes('sleep'))
        : cohortName === 'Postpartum Sleep Deterioration'
        ? p.cohort === 'Postpartum Mental Health'
        : cohortName === 'Medication Adherence Risk'
        ? p.themes.includes('medication adherence')
        : cohortName === 'Missed Appointment + Worsening Symptoms'
        ? p.acuityTrend === 'worsening' && p.riskLevel !== 'low'
        : p.acuityTrend === 'improving'
    ).slice(0, 8);

  const displayPatients = selectedCohort ? cohortPatients(selectedCohort) : PATIENTS.slice(0, 20);

  return (
    <div className="px-8 py-8">
      <div className="mb-6">
        <h1 className="text-[22px] font-semibold tracking-tightest" style={{ color: '#0F172A' }}>Cohorts</h1>
        <p className="text-[13px] mt-1" style={{ color: '#64748B' }}>
          Patient groupings derived from structured clinical signal extraction.
        </p>
      </div>

      {/* Cohort cards */}
      <div className="grid grid-cols-3 gap-3 mb-7">
        {COHORTS.map(cohort => {
          const active = selectedCohort === cohort.name;
          const accent = COHORT_ACCENT[cohort.id] || COHORT_ACCENT['cohort-1'];
          return (
            <div
              key={cohort.id}
              onClick={() => setSelectedCohort(selectedCohort === cohort.name ? null : cohort.name)}
              className="card card-interactive p-5"
              style={{
                borderColor: active ? 'rgba(59,130,246,0.4)' : 'rgba(15,23,42,0.06)',
                boxShadow: active ? '0 4px 16px -4px rgba(59,130,246,0.18)' : undefined,
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className="text-[10.5px] font-medium uppercase tracking-[0.10em] px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: accent.bg, color: accent.color, border: `1px solid ${accent.border}` }}
                >
                  {cohort.name}
                </div>
                <span className="text-[16px] font-medium leading-none" style={{ color: TREND_COLOR[cohort.trend] }}>
                  {TREND_ICON[cohort.trend]}
                </span>
              </div>

              <p className="text-[12px] leading-relaxed mb-4 text-balance" style={{ color: '#64748B' }}>{cohort.description}</p>

              <div className="flex items-center gap-5 mb-4 pb-4" style={{ borderBottom: '1px solid rgba(15,23,42,0.05)' }}>
                <div>
                  <div className="text-[20px] font-semibold leading-none tracking-tightest" style={{ color: '#0F172A' }}>{cohort.patientCount}</div>
                  <div className="text-[10.5px] flex items-center gap-1 mt-1" style={{ color: '#94A3B8' }}>
                    <Users size={9} strokeWidth={1.75} /> patients
                  </div>
                </div>
                <div>
                  <div className="text-[20px] font-semibold leading-none tracking-tightest" style={{ color: '#0F172A' }}>{cohort.noteCount}</div>
                  <div className="text-[10.5px] flex items-center gap-1 mt-1" style={{ color: '#94A3B8' }}>
                    <FileText size={9} strokeWidth={1.75} /> notes
                  </div>
                </div>
                <div className="ml-auto">
                  <div className="text-[20px] font-semibold leading-none tracking-tightest" style={{ color: '#047857' }}>{cohort.confidence}%</div>
                  <div className="text-[10.5px] mt-1" style={{ color: '#94A3B8' }}>confidence</div>
                </div>
              </div>

              <div className="text-[11.5px] leading-relaxed mb-3" style={{ color: '#64748B' }}>
                <span className="font-medium" style={{ color: '#334155' }}>Action: </span>
                {cohort.suggestedAction}
              </div>

              <div className="flex items-center justify-between">
                <TrendBadge trend={cohort.trend} />
                <button className="flex items-center gap-0.5 text-[11.5px] font-medium hover:underline" style={{ color: '#3B82F6' }}>
                  View patients <ChevronRight size={11} strokeWidth={1.75} />
                </button>
              </div>
            </div>
          );
        })}

        {/* "Create cohort" card */}
        <div
          className="rounded-[14px] p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all group"
          style={{ border: '1.5px dashed rgba(15,23,42,0.10)', backgroundColor: 'transparent' }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(59,130,246,0.30)'; e.currentTarget.style.backgroundColor = 'rgba(59,130,246,0.02)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(15,23,42,0.10)'; e.currentTarget.style.backgroundColor = 'transparent'; }}
        >
          <div className="w-10 h-10 rounded-full flex items-center justify-center mb-3 transition-colors" style={{ backgroundColor: 'rgba(15,23,42,0.04)' }}>
            <Plus size={16} strokeWidth={1.75} className="transition-colors" style={{ color: '#94A3B8' }} />
          </div>
          <div className="text-[12.5px] font-medium transition-colors" style={{ color: '#475569' }}>Create new cohort</div>
          <div className="text-[11px] mt-0.5" style={{ color: '#94A3B8' }}>From extracted signals</div>
        </div>
      </div>

      {/* Patient table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(15,23,42,0.05)', backgroundColor: '#FAFAFB' }}>
          <div className="text-[12.5px] font-medium" style={{ color: '#334155' }}>
            {selectedCohort ? `${selectedCohort} — Patients` : 'All Cohorts — Patient Overview'}
          </div>
          {selectedCohort && (
            <button onClick={() => setSelectedCohort(null)} className="text-[11.5px] hover:underline" style={{ color: '#94A3B8' }}>
              Clear filter
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px]">
            <thead>
              <tr>
                {['Patient ID', 'Name', 'Cohort', 'Risk', 'Acuity trend', 'Engagement', 'Suggested action', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[10.5px] font-medium uppercase tracking-[0.10em]" style={{ color: '#94A3B8' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayPatients.map(patient => (
                <tr
                  key={patient.id}
                  className="transition-colors"
                  style={{ borderTop: '1px solid rgba(15,23,42,0.04)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#FAFAFB'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                >
                  <td className="px-4 py-3">
                    <span className="font-mono text-[11.5px] font-medium" style={{ color: '#3B82F6' }}>{patient.id}</span>
                  </td>
                  <td className="px-4 py-3 text-[12.5px] font-medium" style={{ color: '#0F172A' }}>{patient.name}</td>
                  <td className="px-4 py-3 text-[11.5px] max-w-36" style={{ color: '#64748B' }}>{patient.cohort}</td>
                  <td className="px-4 py-3"><RiskBadge level={patient.riskLevel} /></td>
                  <td className="px-4 py-3"><TrendBadge trend={patient.acuityTrend} /></td>
                  <td className="px-4 py-3">
                    <span className="text-[11.5px] font-medium" style={{
                      color: patient.engagementLevel === 'high' ? '#047857' :
                             patient.engagementLevel === 'medium' ? '#B45309' : '#B91C1C'
                    }}>
                      {patient.engagementLevel.charAt(0).toUpperCase() + patient.engagementLevel.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[11.5px] max-w-48" style={{ color: '#64748B' }}>{patient.suggestedAction}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => navigate('patient-detail', patient.id)}
                      className="flex items-center gap-0.5 text-[11.5px] font-medium hover:underline"
                      style={{ color: '#3B82F6' }}
                    >
                      View <ArrowUpRight size={10} strokeWidth={1.75} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3" style={{ borderTop: '1px solid rgba(15,23,42,0.05)', backgroundColor: '#FAFAFB' }}>
          <span className="text-[11px]" style={{ color: '#94A3B8' }}>
            Showing {displayPatients.length} patient{displayPatients.length !== 1 ? 's' : ''} · Source-backed signal groupings — not clinical diagnoses
          </span>
        </div>
      </div>
    </div>
  );
}
