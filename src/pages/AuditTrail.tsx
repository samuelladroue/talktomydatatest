import { useState } from 'react';
import { Shield, ChevronDown, ChevronUp, BookOpen, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { AUDIT_ENTRIES } from '../data';

const CONFIDENCE_STYLES: Record<string, { bg: string; border: string; color: string }> = {
  'High': { bg: 'rgba(16,185,129,0.06)', border: 'rgba(16,185,129,0.20)', color: '#047857' },
  'Very High': { bg: 'rgba(59,130,246,0.06)', border: 'rgba(59,130,246,0.20)', color: '#1D4ED8' },
  'Medium': { bg: 'rgba(245,158,11,0.07)', border: 'rgba(245,158,11,0.22)', color: '#B45309' },
};

export default function AuditTrail() {
  const [expandedId, setExpandedId] = useState<string | null>('audit-001');

  return (
    <div className="px-8 py-8">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tightest" style={{ color: '#0F172A' }}>Sources & Audit Trail</h1>
          <p className="text-[13px] mt-1 max-w-2xl text-balance" style={{ color: '#64748B' }}>
            Every AI-generated insight is traceable to source note excerpts. Full auditability for clinical and operational review.
          </p>
        </div>
        <div
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
          style={{ backgroundColor: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.20)' }}
        >
          <Shield size={11} strokeWidth={1.75} style={{ color: '#10B981' }} />
          <span className="text-[11px] font-medium" style={{ color: '#047857' }}>Source traceability active</span>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { label: 'Total queries', value: '4', icon: BookOpen, color: '#3B82F6', bg: 'rgba(59,130,246,0.08)' },
          { label: 'Source notes cited', value: '125', icon: CheckCircle, color: '#10B981', bg: 'rgba(16,185,129,0.08)' },
          { label: 'Patients referenced', value: '57', icon: Shield, color: '#8B5CF6', bg: 'rgba(139,92,246,0.08)' },
          { label: 'Avg confidence', value: 'High', icon: AlertCircle, color: '#14B8A6', bg: 'rgba(20,184,166,0.08)' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] flex items-center justify-center" style={{ backgroundColor: bg }}>
              <Icon size={14} strokeWidth={1.75} style={{ color }} />
            </div>
            <div>
              <div className="text-[20px] font-semibold leading-none tracking-tightest" style={{ color: '#0F172A' }}>{value}</div>
              <div className="text-[11px] mt-1" style={{ color: '#94A3B8' }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Policy note */}
      <div
        className="rounded-[12px] p-4 mb-5 flex items-start gap-3"
        style={{ backgroundColor: 'rgba(59,130,246,0.025)', border: '1px solid rgba(59,130,246,0.12)' }}
      >
        <Shield size={14} strokeWidth={1.75} className="flex-shrink-0 mt-0.5" style={{ color: '#3B82F6' }} />
        <div>
          <div className="text-[13px] font-medium mb-1" style={{ color: '#1D4ED8' }}>Grounded answers — not AI-generated conclusions</div>
          <div className="text-[11.5px] leading-relaxed" style={{ color: '#475569' }}>
            Every insight shown in MyData is traceable to specific source note excerpts from real clinical documentation.
            No inference is made beyond what is documented. All outputs are intended for operational review by qualified clinical staff.
            This is a synthetic demo — no real patient data is present.
          </div>
        </div>
      </div>

      {/* Audit table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px]">
            <thead>
              <tr style={{ backgroundColor: '#FAFAFB', borderBottom: '1px solid rgba(15,23,42,0.05)' }}>
                {['Query', 'Source notes', 'Patients', 'Confidence', 'Generated', 'Action', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[10.5px] font-medium uppercase tracking-[0.10em] whitespace-nowrap" style={{ color: '#94A3B8' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {AUDIT_ENTRIES.map(entry => (
                <>
                  <tr
                    key={entry.id}
                    className="transition-colors cursor-pointer"
                    style={{ borderTop: '1px solid rgba(15,23,42,0.04)' }}
                    onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#FAFAFB'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                  >
                    <td className="px-4 py-3.5 max-w-xs">
                      <div className="flex items-start gap-2">
                        <BookOpen size={12} strokeWidth={1.75} className="mt-0.5 flex-shrink-0" style={{ color: '#94A3B8' }} />
                        <span className="text-[12.5px] leading-relaxed line-clamp-2" style={{ color: '#334155' }}>{entry.query}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-[13px] font-medium" style={{ color: '#3B82F6' }}>{entry.sourceNotes}</span>
                      <span className="text-[11px] ml-1" style={{ color: '#94A3B8' }}>notes</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-[13px] font-medium" style={{ color: '#0F172A' }}>{entry.patientsAffected}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      {(() => {
                        const s = CONFIDENCE_STYLES[entry.confidence] || CONFIDENCE_STYLES['High'];
                        return (
                          <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-medium" style={{ backgroundColor: s.bg, border: `1px solid ${s.border}`, color: s.color }}>
                            {entry.confidence}
                          </span>
                        );
                      })()}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5 text-[11.5px]" style={{ color: '#94A3B8' }}>
                        <Clock size={10} strokeWidth={1.75} />
                        {entry.generatedAt}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[11.5px] max-w-36" style={{ color: '#475569' }}>{entry.action}</td>
                    <td className="px-4 py-3.5">
                      {expandedId === entry.id
                        ? <ChevronUp size={13} strokeWidth={1.75} style={{ color: '#94A3B8' }} />
                        : <ChevronDown size={13} strokeWidth={1.75} style={{ color: '#94A3B8' }} />
                      }
                    </td>
                  </tr>

                  {expandedId === entry.id && (
                    <tr key={`${entry.id}-expanded`} style={{ backgroundColor: 'rgba(59,130,246,0.02)' }}>
                      <td colSpan={7} className="px-5 py-5 animate-fade-in">
                        <div className="flex items-center gap-2 mb-3">
                          <BookOpen size={12} strokeWidth={1.75} style={{ color: '#94A3B8' }} />
                          <span className="text-[10px] font-medium uppercase tracking-[0.10em]" style={{ color: '#94A3B8' }}>
                            Source excerpts — grounded in {entry.sourceNotes} clinical notes
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          {entry.sources.map((src, i) => (
                            <div key={i} className="rounded-[10px] p-4" style={{ backgroundColor: '#FFFFFF', border: '1px solid rgba(15,23,42,0.06)' }}>
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-mono text-[11.5px] font-medium" style={{ color: '#3B82F6' }}>{src.patientId}</span>
                                <span style={{ color: '#CBD5E1' }}>·</span>
                                <span className="text-[11.5px]" style={{ color: '#94A3B8' }}>{src.date}</span>
                                <span style={{ color: '#CBD5E1' }}>·</span>
                                <span className="text-[11.5px]" style={{ color: '#94A3B8' }}>{src.clinician}</span>
                              </div>
                              <p className="text-[12.5px] italic leading-relaxed mb-2.5" style={{ color: '#334155' }}>"{src.excerpt}"</p>
                              <div className="flex flex-wrap gap-1">
                                {src.signals.map(s => (
                                  <span
                                    key={s}
                                    className="px-2 py-0.5 rounded-full text-[10.5px] font-medium"
                                    style={{ backgroundColor: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.18)', color: '#1D4ED8' }}
                                  >
                                    {s}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ))}
                          {entry.sources.length < entry.sourceNotes && (
                            <div className="col-span-2 text-center py-3 text-[11px]" style={{ color: '#94A3B8' }}>
                              + {entry.sourceNotes - entry.sources.length} additional source notes not shown in this preview
                            </div>
                          )}
                        </div>
                        <div className="mt-3 flex items-center gap-2 text-[11px] px-1" style={{ color: '#94A3B8' }}>
                          <AlertCircle size={10} strokeWidth={1.75} />
                          Source-backed insights — operational prioritization only. Not a clinical diagnosis.
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 flex items-center justify-between" style={{ borderTop: '1px solid rgba(15,23,42,0.05)', backgroundColor: '#FAFAFB' }}>
          <div className="text-[11px]" style={{ color: '#94A3B8' }}>
            {AUDIT_ENTRIES.length} queries · All insights grounded in source documentation
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle size={11} strokeWidth={1.75} style={{ color: '#10B981' }} />
            <span className="text-[11px] font-medium" style={{ color: '#047857' }}>Full audit log active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
