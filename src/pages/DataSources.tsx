import { useState, useEffect, useMemo } from 'react';
import {
  Database, Landmark, Package, Search, X, ArrowRight, Sparkles, BookOpen,
} from 'lucide-react';
import type { PageId, DataSystem, DataRecord, Dataset } from '../types';
import { SourceChip, ConfidenceBadge } from '../components/ui/Badge';
import { DATASETS, RECORDS } from '../data';

interface DataSourcesProps {
  navigate: (page: PageId, regionId?: string) => void;
}

/* System → visual meta (icon + soft-tinted tile color family) */
const SYSTEM_META: Record<DataSystem, { Icon: typeof Database; bg: string; border: string; color: string; dot: string }> = {
  sellout: { Icon: Database,  bg: 'var(--accent-soft)', border: 'var(--accent-soft-border)', color: 'var(--accent-strong)', dot: 'var(--accent)' },
  finance: { Icon: Landmark,  bg: 'var(--up-soft)',     border: 'var(--up-soft-border)',     color: 'var(--up-strong)',     dot: 'var(--up)' },
  supply:  { Icon: Package,   bg: 'var(--watch-soft)',  border: 'var(--watch-soft-border)',  color: 'var(--watch-strong)',  dot: 'var(--watch)' },
};

const STATUS_META: Record<Dataset['status'], { label: string; dot: string; pulse: boolean }> = {
  live:    { label: 'Live',    dot: 'var(--up)',    pulse: false },
  syncing: { label: 'Syncing', dot: 'var(--watch)', pulse: true },
  stale:   { label: 'Stale',   dot: 'var(--down)',  pulse: false },
};

type FilterId = 'all' | DataSystem;
const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all', label: 'All systems' },
  { id: 'sellout', label: 'Sell-out' },
  { id: 'finance', label: 'Finance' },
  { id: 'supply', label: 'Supply' },
];

const SYSTEM_LABEL: Record<DataSystem, string> = {
  sellout: 'Sell-out & POS',
  finance: 'Finance & revenue',
  supply: 'Supply & inventory',
};

function fmt(n: number): string {
  return n.toLocaleString('en-US');
}

/* ── Connected-system card ─────────────────────────────────────────────── */
function SystemCard({ ds }: { ds: Dataset }) {
  const m = SYSTEM_META[ds.system];
  const st = STATUS_META[ds.status];
  const Icon = m.Icon;
  return (
    <div className="card px-4 py-4 flex flex-col">
      <div className="flex items-start justify-between mb-3.5">
        <span className="w-9 h-9 rounded-[10px] flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: m.bg, border: `1px solid ${m.border}` }}>
          <Icon size={16} strokeWidth={1.75} style={{ color: m.color }} />
        </span>
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10.5px] font-medium"
          style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border-subtle)', color: 'var(--secondary)' }}>
          <span className="relative flex w-[7px] h-[7px]">
            {st.pulse && <span className="absolute inline-flex w-full h-full rounded-full opacity-60 animate-ping" style={{ backgroundColor: st.dot }} />}
            <span className="relative inline-flex w-[7px] h-[7px] rounded-full" style={{ backgroundColor: st.dot }} />
          </span>
          {st.label}
        </span>
      </div>
      <div className="text-[13px] font-medium leading-snug" style={{ color: 'var(--text)' }}>{ds.name}</div>
      <div className="text-[11px] mt-0.5 font-mono" style={{ color: 'var(--tertiary)' }}>{ds.sourceLabel}</div>
      <div className="mt-3.5 flex items-baseline gap-1.5">
        <span className="text-[22px] font-semibold leading-none tabular tracking-tightest" style={{ color: 'var(--text)' }}>{fmt(ds.records)}</span>
        <span className="text-[11px]" style={{ color: 'var(--tertiary)' }}>records</span>
      </div>
      <div className="mt-3 pt-3 flex items-center justify-between gap-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <span className="text-[11px]" style={{ color: 'var(--tertiary)' }}>{ds.freshness}</span>
        <span className="text-[11px] truncate" style={{ color: 'var(--quaternary)' }}>{ds.owner}</span>
      </div>
    </div>
  );
}

/* ── Record detail slideover ───────────────────────────────────────────── */
function RecordPanel({ record, onClose, navigate }: { record: DataRecord; onClose: () => void; navigate: (p: PageId, r?: string) => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const m = SYSTEM_META[record.system];

  return (
    <>
      <div className="fixed inset-0 z-30 animate-fade-in" style={{ backgroundColor: 'rgba(23,21,31,0.20)', backdropFilter: 'blur(2px)' }} onClick={onClose} />
      <div className="fixed right-0 top-14 bottom-0 w-[440px] z-40 flex flex-col animate-slide-up"
        style={{ backgroundColor: 'var(--panel)', borderLeft: '1px solid var(--border)', boxShadow: '-16px 0 40px -12px rgba(23,21,31,0.14)' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="flex items-center gap-2">
            <Database size={13} strokeWidth={1.75} style={{ color: 'var(--tertiary)' }} />
            <span className="text-[12px] font-medium" style={{ color: 'var(--text)' }}>Record detail</span>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors" style={{ color: 'var(--tertiary)' }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--surface)'; }} onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}>
            <X size={14} strokeWidth={1.75} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[14px] font-mono font-medium" style={{ color: 'var(--accent-strong)' }}>{record.id}</span>
            <SourceChip system={record.system} />
          </div>
          <div className="text-[13px] font-medium mb-1" style={{ color: 'var(--text)' }}>{record.entity}</div>
          <div className="flex flex-wrap items-center gap-2 text-[11.5px] mb-5" style={{ color: 'var(--tertiary)' }}>
            <span>{record.region}</span><span style={{ color: 'var(--quaternary)' }}>·</span>
            <span>{record.date}</span><span style={{ color: 'var(--quaternary)' }}>·</span>
            <span>{SYSTEM_LABEL[record.system]}</span>
          </div>

          {/* Metric / value strip */}
          <div className="grid grid-cols-2 gap-2 mb-5">
            <div className="rounded-[10px] px-3 py-2.5" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border-subtle)' }}>
              <div className="mono-label mb-1">Metric</div>
              <div className="text-[12.5px] font-medium" style={{ color: 'var(--text)' }}>{record.metric}</div>
            </div>
            <div className="rounded-[10px] px-3 py-2.5" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border-subtle)' }}>
              <div className="mono-label mb-1">Value</div>
              <div className="text-[13px] font-mono font-medium tabular" style={{ color: 'var(--text)' }}>{record.value}</div>
            </div>
          </div>

          {/* Netter reads this as */}
          <div className="rounded-[10px] p-3.5 mb-5" style={{ backgroundColor: 'var(--accent-soft)', border: '1px solid var(--accent-soft-border)' }}>
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles size={11} strokeWidth={1.75} style={{ color: 'var(--accent)' }} />
              <span className="mono-label" style={{ color: 'var(--accent-strong)' }}>Netter reads this as</span>
            </div>
            <p className="text-[12.5px] italic leading-relaxed" style={{ color: 'var(--secondary)' }}>"{record.excerpt}"</p>
          </div>

          {/* Full record */}
          <div className="mb-5">
            <div className="mono-label mb-2.5">Full record</div>
            <p className="text-[13px] leading-[1.7]" style={{ color: 'var(--secondary)' }}>{record.fullText}</p>
          </div>

          {/* Tags */}
          <div className="mb-5">
            <div className="mono-label mb-2.5">Tags</div>
            <div className="flex flex-wrap gap-1.5">
              {record.tags.map(t => (
                <span key={t} className="px-2 py-0.5 rounded-full text-[11px] font-medium"
                  style={{ backgroundColor: m.bg, border: `1px solid ${m.border}`, color: m.color }}>{t}</span>
              ))}
            </div>
          </div>

          {/* Confidence */}
          <div className="flex items-center justify-between rounded-[8px] px-3 py-2.5"
            style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border-subtle)' }}>
            <span className="text-[11.5px]" style={{ color: 'var(--tertiary)' }}>Extraction confidence</span>
            <ConfidenceBadge level={record.confidence} />
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <button onClick={() => { onClose(); navigate('ask-netter'); }} className="btn-primary w-full py-2.5 rounded-[10px] text-[12.5px] flex items-center justify-center gap-1.5">
            Open in Ask Netter<ArrowRight size={12} strokeWidth={2} />
          </button>
        </div>
      </div>
    </>
  );
}

/* ── Table header cell ─────────────────────────────────────────────────── */
function Th({ children, align = 'left' }: { children: React.ReactNode; align?: 'left' | 'right' }) {
  return (
    <th className={`px-4 py-2.5 font-medium whitespace-nowrap ${align === 'right' ? 'text-right' : 'text-left'}`}
      style={{
        color: 'var(--tertiary)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.09em',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
      }}>
      {children}
    </th>
  );
}

export default function DataSources({ navigate }: DataSourcesProps) {
  const [filter, setFilter] = useState<FilterId>('all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<DataRecord | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RECORDS.filter(r => {
      if (filter !== 'all' && r.system !== filter) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.entity.toLowerCase().includes(q) ||
        r.region.toLowerCase().includes(q) ||
        r.excerpt.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  const countFor = (id: FilterId) => id === 'all' ? RECORDS.length : RECORDS.filter(r => r.system === id).length;

  return (
    <div className="px-8 pt-9 pb-12 max-w-[1180px] mx-auto" style={{ backgroundColor: 'var(--bg)' }}>
      {open && <RecordPanel record={open} onClose={() => setOpen(null)} navigate={navigate} />}

      {/* Header */}
      <div className="mb-7">
        <h1 className="text-[22px] font-semibold leading-tight" style={{ color: 'var(--text)', letterSpacing: '-0.025em' }}>Data sources</h1>
        <p className="text-[13.5px] mt-1.5 leading-relaxed" style={{ color: 'var(--tertiary)' }}>
          Everything Netter can read, in one place. 3 systems connected, refreshed continuously.
        </p>
      </div>

      {/* Connected systems */}
      <div className="mb-3 mono-label">Connected systems</div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-9">
        {DATASETS.map(ds => <SystemCard key={ds.id} ds={ds} />)}
      </div>

      {/* Records section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="text-[13px] font-medium" style={{ color: 'var(--text)' }}>Records</span>
          <span className="text-[11.5px] tabular" style={{ color: 'var(--tertiary)' }}>
            {filtered.length} of {RECORDS.length}
          </span>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Filter pills */}
          <div className="flex items-center gap-1 p-0.5 rounded-[10px]" style={{ backgroundColor: 'var(--bg-muted)', border: '1px solid var(--border-subtle)' }}>
            {FILTERS.map(f => {
              const active = filter === f.id;
              return (
                <button key={f.id} onClick={() => setFilter(f.id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] text-[11.5px] font-medium transition-all duration-150"
                  style={{
                    backgroundColor: active ? 'var(--panel)' : 'transparent',
                    color: active ? 'var(--text)' : 'var(--tertiary)',
                    boxShadow: active ? '0 1px 2px rgba(23,21,31,0.06)' : 'none',
                    border: active ? '1px solid var(--border)' : '1px solid transparent',
                  }}>
                  {f.id !== 'all' && (
                    <span className="w-[7px] h-[7px] rounded-full" style={{ backgroundColor: SYSTEM_META[f.id].dot }} />
                  )}
                  {f.label}
                  <span className="tabular" style={{ color: active ? 'var(--quaternary)' : 'var(--quaternary)' }}>{countFor(f.id)}</span>
                </button>
              );
            })}
          </div>

          {/* Search */}
          <div className="relative flex items-center rounded-[10px] transition-all duration-200"
            style={{
              backgroundColor: 'var(--panel)',
              border: `1px solid ${searchFocused ? 'var(--accent)' : 'var(--border)'}`,
              boxShadow: searchFocused ? '0 0 0 4px var(--accent-soft)' : 'none',
            }}>
            <Search size={13} strokeWidth={1.75} className="ml-2.5" style={{ color: searchFocused ? 'var(--accent)' : 'var(--tertiary)' }} />
            <input
              value={query} onChange={e => setQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)}
              placeholder="Search records…"
              className="bg-transparent text-[12.5px] py-1.5 px-2 w-44 focus:outline-none"
              style={{ color: 'var(--text)' }}
            />
            {query && (
              <button onClick={() => setQuery('')} className="mr-2 w-5 h-5 rounded-md flex items-center justify-center transition-colors"
                style={{ color: 'var(--tertiary)' }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--surface)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}>
                <X size={12} strokeWidth={2} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Records table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full border-collapse" style={{ minWidth: 880 }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-muted)', borderBottom: '1px solid var(--border)' }}>
                <Th>Record</Th>
                <Th>System</Th>
                <Th>Region</Th>
                <Th>Entity</Th>
                <Th>Metric</Th>
                <Th align="right">Value</Th>
                <Th>Date</Th>
                <Th>Confidence</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}
                  className="cursor-pointer transition-colors"
                  style={{ borderBottom: '1px solid var(--border-subtle)' }}
                  onClick={() => setOpen(r)}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--surface)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="text-[12px] font-mono font-medium" style={{ color: 'var(--accent-strong)' }}>{r.id}</span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap"><SourceChip system={r.system} /></td>
                  <td className="px-4 py-3 whitespace-nowrap text-[12.5px]" style={{ color: 'var(--secondary)' }}>{r.region}</td>
                  <td className="px-4 py-3 text-[12.5px] max-w-[180px] truncate" style={{ color: 'var(--text)' }}>{r.entity}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-[12.5px]" style={{ color: 'var(--secondary)' }}>{r.metric}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-right text-[12.5px] font-mono tabular" style={{ color: 'var(--text)' }}>{r.value}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-[12px] tabular" style={{ color: 'var(--tertiary)' }}>{r.date}</td>
                  <td className="px-4 py-3 whitespace-nowrap"><ConfidenceBadge level={r.confidence} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty state */}
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
            <span className="w-10 h-10 rounded-[11px] flex items-center justify-center mb-3"
              style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border-subtle)' }}>
              <BookOpen size={16} strokeWidth={1.75} style={{ color: 'var(--tertiary)' }} />
            </span>
            <div className="text-[13px] font-medium mb-1" style={{ color: 'var(--text)' }}>No records match</div>
            <div className="text-[12px] mb-4" style={{ color: 'var(--tertiary)' }}>Try a different system filter or search term.</div>
            <button onClick={() => { setFilter('all'); setQuery(''); }}
              className="btn-secondary px-3 py-1.5 rounded-[9px] text-[12px]">Clear filters</button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 text-[10.5px]" style={{ color: 'var(--quaternary)' }}>
        Synthetic demo data — figures are illustrative.
      </div>
    </div>
  );
}
