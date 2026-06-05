import { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronUp, Filter, FileText } from 'lucide-react';
import { CLINICAL_NOTES, CLINICIANS, COHORT_NAMES } from '../data';
import { RiskBadge, TrendBadge } from '../components/ui/Badge';
import type { PageId } from '../types';

interface ClinicalNotesProps {
  navigate: (page: PageId, patientId?: string) => void;
}

const THEME_OPTIONS = [
  'anxiety escalation', 'sleep disruption', 'panic episodes', 'medication adherence',
  'missed appointments', 'postpartum symptoms', 'work stress', 'emotional overwhelm',
  'treatment improvement', 'dropout risk',
];

const TAG_STYLES: Record<string, { bg: string; border: string; color: string }> = {
  Anxiety: { bg: 'rgba(59,130,246,0.06)', border: 'rgba(59,130,246,0.20)', color: '#1D4ED8' },
  Sleep: { bg: 'rgba(139,92,246,0.06)', border: 'rgba(139,92,246,0.20)', color: '#6D28D9' },
  Medication: { bg: 'rgba(245,158,11,0.07)', border: 'rgba(245,158,11,0.22)', color: '#B45309' },
  Panic: { bg: 'rgba(239,68,68,0.06)', border: 'rgba(239,68,68,0.20)', color: '#B91C1C' },
  'High Risk': { bg: 'rgba(239,68,68,0.06)', border: 'rgba(239,68,68,0.20)', color: '#B91C1C' },
  'Rising Acuity': { bg: 'rgba(249,115,22,0.06)', border: 'rgba(249,115,22,0.20)', color: '#C2410C' },
  Postpartum: { bg: 'rgba(139,92,246,0.06)', border: 'rgba(139,92,246,0.20)', color: '#6D28D9' },
  Adherence: { bg: 'rgba(245,158,11,0.07)', border: 'rgba(245,158,11,0.22)', color: '#B45309' },
  Engagement: { bg: 'rgba(16,185,129,0.07)', border: 'rgba(16,185,129,0.20)', color: '#047857' },
  'Follow-up': { bg: 'rgba(20,184,166,0.06)', border: 'rgba(20,184,166,0.20)', color: '#0F766E' },
  Depression: { bg: 'rgba(100,116,139,0.06)', border: 'rgba(100,116,139,0.16)', color: '#475569' },
  Stress: { bg: 'rgba(244,63,94,0.06)', border: 'rgba(244,63,94,0.18)', color: '#BE123C' },
};

const inputBase = {
  backgroundColor: '#FFFFFF',
  border: '1px solid rgba(15,23,42,0.08)',
  color: '#334155',
};

export default function ClinicalNotes({ navigate }: ClinicalNotesProps) {
  const [search, setSearch] = useState('');
  const [cohortFilter, setCohortFilter] = useState('');
  const [riskFilter, setRiskFilter] = useState('');
  const [clinicianFilter, setClinicianFilter] = useState('');
  const [themeFilter, setThemeFilter] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 15;

  const filtered = useMemo(() => {
    return CLINICAL_NOTES.filter(note => {
      if (cohortFilter && note.cohort !== cohortFilter) return false;
      if (riskFilter && note.riskLevel !== riskFilter) return false;
      if (clinicianFilter && note.clinician !== clinicianFilter) return false;
      if (themeFilter && !note.themes.includes(themeFilter)) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          note.patientId.toLowerCase().includes(q) ||
          note.excerpt.toLowerCase().includes(q) ||
          note.clinician.toLowerCase().includes(q) ||
          note.themes.some(t => t.includes(q))
        );
      }
      return true;
    });
  }, [search, cohortFilter, riskFilter, clinicianFilter, themeFilter]);

  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const clearFilters = () => {
    setSearch(''); setCohortFilter(''); setRiskFilter('');
    setClinicianFilter(''); setThemeFilter(''); setPage(0);
  };

  const hasFilters = search || cohortFilter || riskFilter || clinicianFilter || themeFilter;

  return (
    <div className="px-8 py-8">
      <div className="mb-5 flex items-start justify-between">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tightest" style={{ color: '#0F172A' }}>Clinical Notes</h1>
          <p className="text-[13px] mt-1" style={{ color: '#64748B' }}>
            {filtered.length} of {CLINICAL_NOTES.length} notes · searchable, filterable, source-backed
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-4">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search size={13.5} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#94A3B8' }} />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(0); }}
              placeholder="Search notes, patients, themes…"
              className="focus-ring w-full pl-9 pr-3 py-2 rounded-[9px] text-[12.5px]"
              style={inputBase}
            />
          </div>
          {[
            { val: cohortFilter, setVal: setCohortFilter, placeholder: 'All cohorts', options: COHORT_NAMES },
            { val: riskFilter, setVal: setRiskFilter, placeholder: 'All risk levels', options: ['low', 'medium', 'high', 'critical'] },
            { val: clinicianFilter, setVal: setClinicianFilter, placeholder: 'All clinicians', options: CLINICIANS },
            { val: themeFilter, setVal: setThemeFilter, placeholder: 'All themes', options: THEME_OPTIONS },
          ].map(({ val, setVal, placeholder, options }, i) => (
            <select
              key={i}
              value={val}
              onChange={e => { setVal(e.target.value); setPage(0); }}
              className="focus-ring px-3 py-2 rounded-[9px] text-[12.5px]"
              style={inputBase}
            >
              <option value="">{placeholder}</option>
              {options.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
            </select>
          ))}
          {hasFilters && (
            <button onClick={clearFilters} className="px-3 py-2 text-[12.5px] flex items-center gap-1 rounded-[9px] transition-colors" style={{ color: '#64748B' }}>
              <Filter size={12} strokeWidth={1.75} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px]">
            <thead>
              <tr style={{ backgroundColor: '#FAFAFB', borderBottom: '1px solid rgba(15,23,42,0.05)' }}>
                {['Patient', 'Date', 'Clinician', 'Cohort', 'Risk', 'Themes', 'Excerpt', 'Tags', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[10.5px] font-medium uppercase tracking-[0.10em] whitespace-nowrap" style={{ color: '#94A3B8' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paged.map(note => (
                <>
                  <tr
                    key={note.id}
                    className="transition-colors cursor-pointer"
                    style={{ borderBottom: '1px solid rgba(15,23,42,0.04)' }}
                    onClick={() => setExpandedId(expandedId === note.id ? null : note.id)}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#FAFAFB'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                  >
                    <td className="px-4 py-3">
                      <button
                        className="font-mono text-[11.5px] font-medium hover:underline"
                        style={{ color: '#3B82F6' }}
                        onClick={e => { e.stopPropagation(); navigate('patient-detail', note.patientId); }}
                      >
                        {note.patientId}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-[11.5px] whitespace-nowrap" style={{ color: '#94A3B8' }}>{note.date}</td>
                    <td className="px-4 py-3 text-[11.5px] whitespace-nowrap" style={{ color: '#475569' }}>{note.clinician}</td>
                    <td className="px-4 py-3 text-[11.5px] whitespace-nowrap max-w-32 truncate" style={{ color: '#475569' }}>{note.cohort}</td>
                    <td className="px-4 py-3"><RiskBadge level={note.riskLevel} /></td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1 max-w-40">
                        {note.themes.slice(0, 2).map(t => (
                          <span key={t} className="px-1.5 py-0.5 rounded text-[10.5px]" style={{ backgroundColor: 'rgba(15,23,42,0.04)', color: '#64748B' }}>{t}</span>
                        ))}
                        {note.themes.length > 2 && (
                          <span className="text-[10.5px]" style={{ color: '#94A3B8' }}>+{note.themes.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[12px] max-w-xs leading-relaxed" style={{ color: '#475569' }}>
                      <span className="line-clamp-2">{note.excerpt}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1 max-w-36">
                        {note.tags.slice(0, 2).map(tag => {
                          const s = TAG_STYLES[tag] || { bg: 'rgba(100,116,139,0.06)', border: 'rgba(100,116,139,0.16)', color: '#475569' };
                          return (
                            <span key={tag} className="px-1.5 py-0.5 rounded text-[10.5px] font-medium" style={{ backgroundColor: s.bg, border: `1px solid ${s.border}`, color: s.color }}>
                              {tag}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {expandedId === note.id
                        ? <ChevronUp size={13} strokeWidth={1.75} style={{ color: '#94A3B8' }} />
                        : <ChevronDown size={13} strokeWidth={1.75} style={{ color: '#94A3B8' }} />
                      }
                    </td>
                  </tr>
                  {expandedId === note.id && (
                    <tr key={`${note.id}-expanded`} style={{ backgroundColor: 'rgba(59,130,246,0.025)' }}>
                      <td colSpan={9} className="px-6 py-5 animate-fade-in">
                        <div className="grid grid-cols-2 gap-7">
                          <div>
                            <div className="text-[10px] font-medium uppercase tracking-[0.10em] mb-2" style={{ color: '#94A3B8' }}>Full note excerpt</div>
                            <p className="text-[13px] leading-relaxed italic" style={{ color: '#334155' }}>"{note.fullText}"</p>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {note.tags.map(tag => {
                                const s = TAG_STYLES[tag] || { bg: 'rgba(100,116,139,0.06)', border: 'rgba(100,116,139,0.16)', color: '#475569' };
                                return (
                                  <span key={tag} className="px-2 py-0.5 rounded-full text-[10.5px] font-medium" style={{ backgroundColor: s.bg, border: `1px solid ${s.border}`, color: s.color }}>
                                    {tag}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-medium uppercase tracking-[0.10em] mb-2" style={{ color: '#94A3B8' }}>Extracted signals</div>
                            <div className="space-y-1.5">
                              {[
                                ['Anxiety trend', note.signals.anxietyTrend],
                                ['Sleep quality', note.signals.sleepQuality],
                                ['Medication', note.signals.medicationAdherence],
                                ['Appointments', note.signals.appointmentAdherence],
                              ].map(([k, v]) => (
                                <div key={k} className="flex gap-3">
                                  <span className="text-[11.5px] w-28" style={{ color: '#94A3B8' }}>{k}:</span>
                                  <span className="text-[11.5px] font-medium" style={{ color: '#334155' }}>{v}</span>
                                </div>
                              ))}
                              <div className="flex gap-3 items-center">
                                <span className="text-[11.5px] w-28" style={{ color: '#94A3B8' }}>Acuity trend:</span>
                                <TrendBadge trend={note.signals.acuityTrend.toLowerCase()} />
                              </div>
                              <div className="flex gap-3 items-center">
                                <span className="text-[11.5px] w-28" style={{ color: '#94A3B8' }}>Confidence:</span>
                                <span className="text-[11.5px] font-medium" style={{ color: '#047857' }}>{note.signals.confidenceScore}%</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 flex items-center justify-between" style={{ borderTop: '1px solid rgba(15,23,42,0.05)', backgroundColor: '#FAFAFB' }}>
          <div className="text-[11.5px]" style={{ color: '#94A3B8' }}>
            {filtered.length === 0 ? 'No notes found' : `Showing ${page * PAGE_SIZE + 1}–${Math.min((page + 1) * PAGE_SIZE, filtered.length)} of ${filtered.length}`}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="btn-secondary px-3 py-1.5 text-[11.5px] rounded-[8px] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-[11.5px]" style={{ color: '#94A3B8' }}>{page + 1} / {totalPages || 1}</span>
            <button
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="btn-secondary px-3 py-1.5 text-[11.5px] rounded-[8px] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {paged.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <FileText size={28} strokeWidth={1.5} style={{ color: '#CBD5E1' }} className="mb-3" />
          <p className="text-[13px]" style={{ color: '#94A3B8' }}>No notes match your filters.</p>
          <button onClick={clearFilters} className="mt-2 text-[12.5px] hover:underline" style={{ color: '#3B82F6' }}>Clear all filters</button>
        </div>
      )}
    </div>
  );
}
