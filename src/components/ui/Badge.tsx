interface BadgeProps {
  children: React.ReactNode;
  variant?: 'blue' | 'teal' | 'purple' | 'amber' | 'red' | 'emerald' | 'slate' | 'violet';
  size?: 'sm' | 'md';
}

const VARIANTS = {
  blue: 'text-blue-700',
  teal: 'text-teal-700',
  purple: 'text-purple-700',
  amber: 'text-amber-700',
  red: 'text-red-700',
  emerald: 'text-emerald-700',
  slate: 'text-slate-600',
  violet: 'text-violet-700',
};

const VARIANT_STYLES: Record<string, { bg: string; border: string }> = {
  blue: { bg: 'rgba(59,130,246,0.06)', border: 'rgba(59,130,246,0.20)' },
  teal: { bg: 'rgba(20,184,166,0.06)', border: 'rgba(20,184,166,0.20)' },
  purple: { bg: 'rgba(139,92,246,0.06)', border: 'rgba(139,92,246,0.20)' },
  amber: { bg: 'rgba(245,158,11,0.07)', border: 'rgba(245,158,11,0.22)' },
  red: { bg: 'rgba(239,68,68,0.06)', border: 'rgba(239,68,68,0.20)' },
  emerald: { bg: 'rgba(16,185,129,0.06)', border: 'rgba(16,185,129,0.20)' },
  slate: { bg: 'rgba(100,116,139,0.06)', border: 'rgba(100,116,139,0.16)' },
  violet: { bg: 'rgba(139,92,246,0.06)', border: 'rgba(139,92,246,0.20)' },
};

export default function Badge({ children, variant = 'slate', size = 'sm' }: BadgeProps) {
  const styles = VARIANT_STYLES[variant];
  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${
        size === 'sm' ? 'px-2 py-0.5 text-[10.5px]' : 'px-2.5 py-1 text-[11.5px]'
      } ${VARIANTS[variant]}`}
      style={{
        backgroundColor: styles.bg,
        border: `1px solid ${styles.border}`,
        letterSpacing: '-0.005em',
      }}
    >
      {children}
    </span>
  );
}

export function RiskBadge({ level }: { level: string }) {
  const map: Record<string, { label: string; bg: string; border: string; color: string }> = {
    low: { label: 'Low risk', bg: 'rgba(16,185,129,0.07)', border: 'rgba(16,185,129,0.20)', color: '#047857' },
    medium: { label: 'Medium risk', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.22)', color: '#B45309' },
    high: { label: 'High risk', bg: 'rgba(239,68,68,0.07)', border: 'rgba(239,68,68,0.20)', color: '#B91C1C' },
    critical: { label: 'Critical', bg: 'rgba(139,92,246,0.08)', border: 'rgba(139,92,246,0.22)', color: '#6D28D9' },
  };
  const { label, bg, border, color } = map[level] ?? map.medium;
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-medium"
      style={{ backgroundColor: bg, border: `1px solid ${border}`, color, letterSpacing: '-0.005em' }}
    >
      {label}
    </span>
  );
}

export function TrendBadge({ trend }: { trend: string }) {
  const map: Record<string, { label: string; bg: string; border: string; color: string }> = {
    improving: { label: '↑ Improving', bg: 'rgba(16,185,129,0.07)', border: 'rgba(16,185,129,0.20)', color: '#047857' },
    stable: { label: '→ Stable', bg: 'rgba(100,116,139,0.06)', border: 'rgba(100,116,139,0.16)', color: '#475569' },
    worsening: { label: '↓ Worsening', bg: 'rgba(239,68,68,0.06)', border: 'rgba(239,68,68,0.20)', color: '#B91C1C' },
  };
  const { label, bg, border, color } = map[trend] ?? map.stable;
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-medium"
      style={{ backgroundColor: bg, border: `1px solid ${border}`, color, letterSpacing: '-0.005em' }}
    >
      {label}
    </span>
  );
}
