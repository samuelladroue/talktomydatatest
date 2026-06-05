import { useState } from 'react';
import { Sparkles, ArrowUp, ArrowRight, TrendingUp, AlertTriangle, PackageSearch } from 'lucide-react';
import type { PageId } from '../types';
import { KPIS, COMPANY } from '../data';
import { DeltaBadge } from '../components/ui/Badge';
import { NetterMark } from '../components/NetterLogo';

interface OverviewProps {
  navigate: (page: PageId, regionId?: string) => void;
  askNetter: (query: string) => void;
}

const SUGGESTED = [
  'Which regions are driving Q3 performance, and where are we below plan?',
  'Which SKUs are at risk of stockout before the holiday launch?',
  'Compare Europe and Asia Pacific margin performance',
];

const FLAGGED = [
  {
    icon: TrendingUp, tone: 'up' as const,
    title: 'Americas is the most efficient place to add launch units',
    detail: '$612M sell-out, +4.1% over plan, best margin and attach rate in the network.',
    query: 'Which regions are driving Q3 performance, and where are we below plan?',
  },
  {
    icon: PackageSearch, tone: 'watch' as const,
    title: 'Asia Pacific growth is outrunning its supply',
    detail: '+18.4% YoY, but Singapore weeks-of-supply fell to 5.9, below the 7.0 floor.',
    query: 'Which SKUs are at risk of stockout before the holiday launch?',
  },
  {
    icon: AlertTriangle, tone: 'down' as const,
    title: 'Japan is the only region below plan',
    detail: '-6.2% to target, concentrated in the mid-tier line. A markdown would deepen overstock.',
    query: 'Where are we below plan this quarter, and why?',
  },
];

const TONE_VAR: Record<'up' | 'watch' | 'down', { bg: string; border: string; color: string }> = {
  up: { bg: 'var(--up-soft)', border: 'var(--up-soft-border)', color: 'var(--up-strong)' },
  watch: { bg: 'var(--watch-soft)', border: 'var(--watch-soft-border)', color: 'var(--watch-strong)' },
  down: { bg: 'var(--down-soft)', border: 'var(--down-soft-border)', color: 'var(--down-strong)' },
};

export default function Overview({ navigate, askNetter }: OverviewProps) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const submit = (text?: string) => {
    const q = (text ?? query).trim();
    if (q) { askNetter(q); setQuery(''); } else { navigate('ask-netter'); }
  };

  return (
    <div className="px-8 pt-10 pb-12 max-w-4xl mx-auto">
      {/* Greeting */}
      <div className="mb-7">
        <div className="mono-label mb-2">{COMPANY} · Q3 FY26 close</div>
        <h1 className="text-[27px] font-semibold leading-[1.15]" style={{ color: 'var(--text)', letterSpacing: '-0.028em' }}>
          Good morning. Here is where the quarter stands.
        </h1>
      </div>

      {/* Composer */}
      <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="mb-3">
        <div className="relative rounded-[16px] transition-all duration-200" style={{
          backgroundColor: 'var(--panel)',
          border: `1px solid ${isFocused ? 'var(--accent)' : 'var(--border)'}`,
          boxShadow: isFocused ? '0 0 0 4px var(--accent-soft), 0 12px 32px -16px rgba(23,21,31,0.14)' : '0 10px 30px -16px rgba(23,21,31,0.12), 0 1px 2px rgba(23,21,31,0.04)',
        }}>
          <div className="flex items-center gap-3 pl-4 pr-2 py-2.5">
            <NetterMark size={28} />
            <input
              value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()}
              onFocus={() => setIsFocused(true)} onBlur={() => setIsFocused(false)}
              placeholder="Ask anything about your business…"
              className="flex-1 bg-transparent text-[14.5px] py-2 focus:outline-none"
              style={{ color: 'var(--text)' }}
            />
            <button type="submit" className="w-9 h-9 rounded-[11px] flex items-center justify-center transition-all duration-200 flex-shrink-0"
              style={{ backgroundColor: query.trim() ? 'var(--accent)' : 'var(--surface-strong)', color: query.trim() ? '#fff' : 'var(--quaternary)' }}>
              <ArrowUp size={15} strokeWidth={2.25} />
            </button>
          </div>
        </div>
      </form>

      {/* Suggested chips */}
      <div className="flex flex-wrap gap-2 mb-10">
        {SUGGESTED.map(p => (
          <button key={p} onClick={() => submit(p)}
            className="group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] transition-all duration-200"
            style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--border)', color: 'var(--secondary)' }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent-soft-border)'; e.currentTarget.style.color = 'var(--text)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--secondary)'; }}>
            <Sparkles size={11} strokeWidth={1.75} style={{ color: 'var(--accent)' }} />
            {p}
            <ArrowRight size={10} strokeWidth={1.75} className="opacity-0 group-hover:opacity-100 transition-opacity -mr-0.5" />
          </button>
        ))}
      </div>

      {/* KPI strip */}
      <div className="mb-3 mono-label">Quarter at a glance</div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-10">
        {KPIS.map(k => (
          <div key={k.id} className="card px-4 py-3.5">
            <div className="text-[11.5px] mb-2" style={{ color: 'var(--tertiary)' }}>{k.label}</div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-[23px] font-semibold leading-none tabular tracking-tightest" style={{ color: 'var(--text)' }}>{k.value}</span>
              {k.delta !== undefined && k.delta !== 0 && <DeltaBadge value={k.delta} />}
            </div>
            {k.sub && <div className="text-[11px] mt-2" style={{ color: 'var(--tertiary)' }}>{k.sub}</div>}
          </div>
        ))}
      </div>

      {/* What Netter flagged */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <NetterMark size={18} radius={6} />
          <span className="text-[13px] font-medium" style={{ color: 'var(--text)' }}>What Netter flagged this morning</span>
        </div>
        <button onClick={() => navigate('ask-netter')} className="text-[11.5px] font-medium flex items-center gap-1 hover:gap-1.5 transition-all" style={{ color: 'var(--accent-strong)' }}>
          Ask a question <ArrowRight size={11} strokeWidth={2} />
        </button>
      </div>
      <div className="card divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
        {FLAGGED.map(({ icon: Icon, tone, title, detail, query: q }) => {
          const s = TONE_VAR[tone];
          return (
            <button key={title} onClick={() => askNetter(q)} className="w-full text-left flex items-start gap-3.5 px-5 py-4 transition-colors group"
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--surface)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}>
              <span className="w-8 h-8 rounded-[9px] flex items-center justify-center flex-shrink-0 mt-0.5" style={{ backgroundColor: s.bg, border: `1px solid ${s.border}` }}>
                <Icon size={15} strokeWidth={1.85} style={{ color: s.color }} />
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-medium leading-snug" style={{ color: 'var(--text)' }}>{title}</div>
                <div className="text-[12px] leading-relaxed mt-0.5" style={{ color: 'var(--tertiary)' }}>{detail}</div>
              </div>
              <ArrowRight size={14} strokeWidth={1.75} className="flex-shrink-0 mt-1 transition-transform group-hover:translate-x-0.5" style={{ color: 'var(--quaternary)' }} />
            </button>
          );
        })}
      </div>

      <div className="mt-4 text-[10.5px]" style={{ color: 'var(--quaternary)' }}>
        Synthetic demo data — figures are illustrative. Built on the Netter platform.
      </div>
    </div>
  );
}
