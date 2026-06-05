import { useState } from 'react';
import {
  ShieldCheck, Link2, FileDown, ChevronDown, MessageSquareQuote, BookOpen,
} from 'lucide-react';
import type { AuditEntry, DataSystem } from '../types';
import { SourceChip, ConfidenceBadge } from '../components/ui/Badge';
import { AUDIT_ENTRIES } from '../data';

const REASSURANCE: { icon: typeof ShieldCheck; label: string; detail: string }[] = [
  { icon: ShieldCheck, label: 'Grounded', detail: 'Every answer cites source records' },
  { icon: Link2, label: 'Traceable', detail: 'Back to the exact system row' },
  { icon: FileDown, label: 'Exportable', detail: 'Logged for review and audit' },
];

const SYSTEM_DOT: Record<DataSystem, string> = {
  sellout: 'var(--accent)',
  finance: 'var(--up)',
  supply: 'var(--watch)',
};

function EntryCard({ entry, isOpen, onToggle }: { entry: AuditEntry; isOpen: boolean; onToggle: () => void }) {
  return (
    <div
      className="rounded-[12px] overflow-hidden transition-all duration-200"
      style={{
        backgroundColor: 'var(--panel)',
        border: `1px solid ${isOpen ? 'var(--accent-soft-border)' : 'var(--border)'}`,
        boxShadow: isOpen ? '0 8px 24px -12px rgba(23,21,31,0.10)' : 'none',
      }}
    >
      {/* Header row — clickable */}
      <button
        type="button"
        onClick={onToggle}
        className="w-full text-left px-4 sm:px-5 py-4 transition-colors focus-ring"
        style={{ backgroundColor: 'transparent' }}
        onMouseEnter={(e) => { if (!isOpen) e.currentTarget.style.backgroundColor = 'var(--surface)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
        aria-expanded={isOpen}
      >
        <div className="flex items-start gap-3">
          <MessageSquareQuote size={15} strokeWidth={1.75} className="flex-shrink-0 mt-[3px]" style={{ color: 'var(--accent)' }} />
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] font-medium leading-snug" style={{ color: 'var(--text)' }}>
              &ldquo;{entry.query}&rdquo;
            </p>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 mt-2.5">
              <span className="mono-label">{entry.generatedAt}</span>
              <span className="w-px h-3 self-center" style={{ backgroundColor: 'var(--border-med)' }} />
              <div className="flex items-center gap-1.5">
                {entry.systemsUsed.map((s) => <SourceChip key={s} system={s} />)}
              </div>
              <span
                className="inline-flex items-center gap-1 text-[11px] px-2 py-[3px] rounded-full tabular"
                style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--secondary)', fontVariantNumeric: 'tabular-nums' }}
              >
                <BookOpen size={10} strokeWidth={1.75} style={{ color: 'var(--tertiary)' }} />
                Grounded in {entry.sources} record{entry.sources === 1 ? '' : 's'}
              </span>
              <ConfidenceBadge level={entry.confidence} />
            </div>
          </div>
          <div className="flex flex-col items-end gap-2 flex-shrink-0 pl-1">
            <ChevronDown
              size={16}
              strokeWidth={1.75}
              className="transition-transform duration-200"
              style={{ color: 'var(--tertiary)', transform: isOpen ? 'rotate(180deg)' : 'none' }}
            />
          </div>
        </div>

        {/* Action tag */}
        <div className="flex items-center gap-2 mt-3 pl-[27px]">
          <span className="mono-label" style={{ color: 'var(--quaternary)' }}>Action</span>
          <span
            className="text-[11px] px-2 py-[3px] rounded-[6px]"
            style={{ backgroundColor: 'var(--bg-muted)', border: '1px solid var(--border-subtle)', color: 'var(--secondary)' }}
          >
            {entry.action}
          </span>
        </div>
      </button>

      {/* Expanded source rows */}
      {isOpen && (
        <div className="px-4 sm:px-5 pb-5 pt-1 animate-slide-up" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <div className="mono-label mt-4 mb-3">Grounded in these records</div>
          <div className="space-y-2">
            {entry.sourceRows.map((row) => (
              <div
                key={row.recordId}
                className="rounded-[10px] px-3.5 py-3"
                style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
              >
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="w-[7px] h-[7px] rounded-full flex-shrink-0" style={{ backgroundColor: SYSTEM_DOT[row.system] }} />
                  <span className="text-[11.5px] font-mono font-medium" style={{ color: 'var(--accent-strong)' }}>{row.recordId}</span>
                  <span style={{ color: 'var(--quaternary)' }}>·</span>
                  <span className="text-[11.5px]" style={{ color: 'var(--tertiary)' }}>{row.region}</span>
                  <span style={{ color: 'var(--quaternary)' }}>·</span>
                  <span className="text-[11.5px] tabular" style={{ color: 'var(--tertiary)', fontVariantNumeric: 'tabular-nums' }}>{row.date}</span>
                </div>
                <p className="text-[12.5px] italic leading-relaxed mt-2" style={{ color: 'var(--secondary)' }}>
                  &ldquo;{row.excerpt}&rdquo;
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {row.signals.map((sig) => (
                    <span
                      key={sig}
                      className="px-2 py-0.5 rounded-full text-[11px] font-medium"
                      style={{ backgroundColor: 'var(--accent-soft)', border: '1px solid var(--accent-soft-border)', color: 'var(--accent-strong)' }}
                    >
                      {sig}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AuditTrail() {
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set([AUDIT_ENTRIES[0]?.id]));

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const totalRecords = AUDIT_ENTRIES.reduce((sum, e) => sum + e.sources, 0);

  return (
    <div className="px-8 pt-10 pb-12 max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-7">
        <div className="mono-label mb-2">Governance · {AUDIT_ENTRIES.length} logged answers</div>
        <h1 className="text-[22px] font-semibold leading-[1.2]" style={{ color: 'var(--text)', letterSpacing: '-0.025em' }}>
          Sources &amp; audit
        </h1>
        <p className="text-[13.5px] leading-relaxed mt-2 max-w-2xl" style={{ color: 'var(--tertiary)' }}>
          Every answer Netter gives is logged with the systems and the exact records it grounded in.
        </p>

        {/* Reassurance row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-5">
          {REASSURANCE.map(({ icon: Icon, label, detail }) => (
            <div
              key={label}
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-[10px]"
              style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--border)' }}
            >
              <span
                className="w-7 h-7 rounded-[8px] flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: 'var(--accent-soft)', border: '1px solid var(--accent-soft-border)' }}
              >
                <Icon size={13} strokeWidth={1.75} style={{ color: 'var(--accent-strong)' }} />
              </span>
              <div className="min-w-0">
                <div className="mono-label" style={{ color: 'var(--accent-strong)' }}>{label}</div>
                <div className="text-[11.5px] leading-snug mt-0.5" style={{ color: 'var(--tertiary)' }}>{detail}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Audit log */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <span className="mono-label">Answer log</span>
        </div>
        <span className="text-[11px] tabular" style={{ color: 'var(--quaternary)', fontVariantNumeric: 'tabular-nums' }}>
          {totalRecords} source records across {AUDIT_ENTRIES.length} answers
        </span>
      </div>

      <div className="space-y-2.5">
        {AUDIT_ENTRIES.map((entry) => (
          <EntryCard
            key={entry.id}
            entry={entry}
            isOpen={openIds.has(entry.id)}
            onToggle={() => toggle(entry.id)}
          />
        ))}
      </div>

      {/* Footer */}
      <p className="text-[10.5px] mt-8" style={{ color: 'var(--quaternary)' }}>
        Synthetic demo data — figures are illustrative.
      </p>
    </div>
  );
}
