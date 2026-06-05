import { useState } from 'react';
import { Users, ArrowRight, X, Layers, ShieldCheck } from 'lucide-react';
import type { PageId } from '../types';
import { SEGMENTS, REGIONS } from '../data';
import { DeltaBadge, TrendBadge, toneStyle } from '../components/ui/Badge';

interface SegmentsProps {
  navigate: (page: PageId, regionId?: string) => void;
}

export default function Segments({ navigate }: SegmentsProps) {
  const [selected, setSelected] = useState<string | null>(null);

  const activeSegment = SEGMENTS.find(s => s.id === selected) ?? null;

  return (
    <div className="px-8 pt-10 pb-12 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-7">
        <div className="mono-label mb-2 flex items-center gap-1.5">
          <Layers size={11} strokeWidth={1.75} style={{ color: 'var(--accent)' }} />
          Portfolio
        </div>
        <h1 className="text-[22px] font-semibold leading-[1.15]" style={{ color: 'var(--text)', letterSpacing: '-0.028em' }}>
          Segments
        </h1>
        <p className="text-[13.5px] mt-1.5 leading-relaxed" style={{ color: 'var(--tertiary)' }}>
          Groupings Netter derived from sell-out, finance and supply signals.
        </p>
      </div>

      {/* Segment cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-10">
        {SEGMENTS.map(seg => {
          const s = toneStyle(seg.accent);
          const isActive = seg.id === selected;
          return (
            <button
              key={seg.id}
              onClick={() => setSelected(isActive ? null : seg.id)}
              className="card card-interactive text-left flex flex-col p-4 transition-all duration-200"
              style={isActive ? { borderColor: 'var(--accent)', boxShadow: '0 0 0 3px var(--accent-soft), 0 10px 24px -14px rgba(23,21,31,0.16)' } : undefined}
            >
              {/* Pill + trend */}
              <div className="flex items-start justify-between gap-2 mb-2.5">
                <span
                  className="inline-flex items-center rounded-full px-2.5 py-1 text-[11.5px] font-medium"
                  style={{ backgroundColor: s.bg, border: `1px solid ${s.border}`, color: s.color, letterSpacing: '-0.005em' }}
                >
                  {seg.name}
                </span>
                <TrendBadge trend={seg.trend} />
              </div>

              {/* Description */}
              <p className="text-[12px] leading-relaxed text-balance" style={{ color: 'var(--tertiary)' }}>
                {seg.description}
              </p>

              {/* Hairline divider */}
              <div className="my-3.5" style={{ borderTop: '1px solid var(--border-subtle)' }} />

              {/* Stat row */}
              <div className="grid grid-cols-4 gap-2 mb-3.5">
                <div>
                  <div className="mono-label mb-1 flex items-center gap-1">
                    <Users size={10} strokeWidth={1.75} style={{ color: 'var(--quaternary)' }} />
                    Acct
                  </div>
                  <div className="text-[14px] font-semibold tabular tracking-tightest" style={{ color: 'var(--text)' }}>{seg.accounts}</div>
                </div>
                <div>
                  <div className="mono-label mb-1">Rev</div>
                  <div className="text-[14px] font-semibold tabular tracking-tightest" style={{ color: 'var(--text)' }}>${seg.revenue}M</div>
                </div>
                <div>
                  <div className="mono-label mb-1">Share</div>
                  <div className="text-[14px] font-semibold tabular tracking-tightest" style={{ color: 'var(--text)' }}>{seg.share.toFixed(1)}%</div>
                </div>
                <div>
                  <div className="mono-label mb-1 flex items-center gap-1">
                    <ShieldCheck size={10} strokeWidth={1.75} style={{ color: 'var(--up)' }} />
                    Conf
                  </div>
                  <div className="text-[14px] font-semibold tabular tracking-tightest" style={{ color: 'var(--up-strong)' }}>{seg.confidence}%</div>
                </div>
              </div>

              {/* Suggested action */}
              <div
                className="rounded-[9px] px-2.5 py-2 text-[11.5px] leading-snug mb-3.5"
                style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border-subtle)', color: 'var(--secondary)' }}
              >
                <span className="font-medium" style={{ color: 'var(--text)' }}>Action: </span>
                {seg.suggestedAction}
              </div>

              {/* Footer */}
              <div className="mt-auto flex items-center justify-between pt-0.5">
                <span className="text-[11px]" style={{ color: 'var(--quaternary)' }}>
                  {seg.accounts} accounts grouped
                </span>
                <span
                  className="text-[11.5px] font-medium inline-flex items-center gap-1 transition-all"
                  style={{ color: 'var(--accent-strong)' }}
                >
                  View members <ArrowRight size={11} strokeWidth={2} />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Regions table */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="min-w-0">
            <div className="text-[13.5px] font-medium leading-snug" style={{ color: 'var(--text)' }}>
              {activeSegment ? activeSegment.name : 'All regions'}
            </div>
            <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--tertiary)' }}>
              {activeSegment
                ? 'Regions contributing to this segment, ranked by Q3 sell-out.'
                : 'Every Meridian region, ranked by Q3 sell-out. Select a segment above to focus.'}
            </div>
          </div>
          {activeSegment && (
            <button
              onClick={() => setSelected(null)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-medium transition-colors flex-shrink-0"
              style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--secondary)' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-med)'; e.currentTarget.style.color = 'var(--text)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--secondary)'; }}
            >
              <X size={11} strokeWidth={2} />
              Clear filter
            </button>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <th className="text-left mono-label font-normal px-5 py-2.5">Region</th>
                <th className="text-right mono-label font-normal px-3 py-2.5">Q3 sell-out</th>
                <th className="text-right mono-label font-normal px-3 py-2.5">YoY</th>
                <th className="text-right mono-label font-normal px-3 py-2.5">vs plan</th>
                <th className="text-right mono-label font-normal px-3 py-2.5">Margin</th>
                <th className="text-left mono-label font-normal px-3 py-2.5">Trend</th>
                <th className="px-5 py-2.5"></th>
              </tr>
            </thead>
            <tbody>
              {REGIONS.map(region => (
                <tr
                  key={region.id}
                  className="group cursor-pointer transition-colors"
                  style={{ borderBottom: '1px solid var(--border-subtle)' }}
                  onClick={() => navigate('region-detail', region.id)}
                  onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'var(--surface)'; }}
                  onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                >
                  <td className="px-5 py-3">
                    <div className="text-[13px] font-medium leading-tight" style={{ color: 'var(--text)' }}>{region.name}</div>
                    <div className="text-[10.5px] font-mono mt-0.5" style={{ color: 'var(--tertiary)' }}>{region.code}</div>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <span className="text-[13px] font-medium tabular" style={{ color: 'var(--text)', fontVariantNumeric: 'tabular-nums' }}>${region.sellout}M</span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <div className="inline-flex justify-end"><DeltaBadge value={region.yoy} /></div>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <div className="inline-flex justify-end"><DeltaBadge value={region.planVar} /></div>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <span className="text-[13px] tabular" style={{ color: 'var(--secondary)', fontVariantNumeric: 'tabular-nums' }}>{region.margin.toFixed(1)}%</span>
                  </td>
                  <td className="px-3 py-3">
                    <TrendBadge trend={region.trend} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <span
                      className="inline-flex items-center gap-1 text-[11.5px] font-medium opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ color: 'var(--accent-strong)' }}
                    >
                      View <ArrowRight size={11} strokeWidth={2} className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 text-[10.5px]" style={{ color: 'var(--quaternary)' }}>
        Synthetic demo data — figures are illustrative.
      </div>
    </div>
  );
}
