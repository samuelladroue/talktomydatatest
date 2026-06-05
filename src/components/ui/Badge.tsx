import { ArrowUpRight, ArrowDownRight, Minus, ShieldCheck } from 'lucide-react';
import type { ConfidenceLevel, DataSystem, Tone, Trend } from '../../types';

type Variant = 'accent' | 'up' | 'down' | 'watch' | 'neutral';

const VARIANT_STYLE: Record<Variant, { bg: string; border: string; color: string }> = {
  accent:  { bg: 'var(--accent-soft)', border: 'var(--accent-soft-border)', color: 'var(--accent-strong)' },
  up:      { bg: 'var(--up-soft)',     border: 'var(--up-soft-border)',     color: 'var(--up-strong)' },
  down:    { bg: 'var(--down-soft)',   border: 'var(--down-soft-border)',   color: 'var(--down-strong)' },
  watch:   { bg: 'var(--watch-soft)',  border: 'var(--watch-soft-border)',  color: 'var(--watch-strong)' },
  neutral: { bg: 'var(--surface)',     border: 'var(--border)',             color: 'var(--secondary)' },
};

export default function Badge({
  children, variant = 'neutral', size = 'sm',
}: { children: React.ReactNode; variant?: Variant; size?: 'sm' | 'md' }) {
  const s = VARIANT_STYLE[variant];
  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${size === 'sm' ? 'px-2 py-0.5 text-[10.5px]' : 'px-2.5 py-1 text-[11.5px]'}`}
      style={{ backgroundColor: s.bg, border: `1px solid ${s.border}`, color: s.color, letterSpacing: '-0.005em' }}
    >
      {children}
    </span>
  );
}

/* Signed % delta — green up / rose down, mono numerals */
export function DeltaBadge({ value, suffix = '%', size = 'sm' }: { value: number; suffix?: string; size?: 'sm' | 'md' }) {
  const up = value > 0;
  const flat = value === 0;
  const variant: Variant = flat ? 'neutral' : up ? 'up' : 'down';
  const s = VARIANT_STYLE[variant];
  const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full font-medium tabular ${size === 'sm' ? 'px-1.5 py-0.5 text-[10.5px]' : 'px-2 py-0.5 text-[12px]'}`}
      style={{ backgroundColor: s.bg, border: `1px solid ${s.border}`, color: s.color, fontVariantNumeric: 'tabular-nums' }}
    >
      <Icon size={size === 'sm' ? 10 : 12} strokeWidth={2.25} />
      {up ? '+' : flat ? '' : ''}{value.toFixed(1)}{suffix}
    </span>
  );
}

const CONFIDENCE_LABEL: Record<ConfidenceLevel, string> = {
  low: 'Low confidence', medium: 'Medium confidence', high: 'High confidence', 'very-high': 'Very high confidence',
};
const CONFIDENCE_VARIANT: Record<ConfidenceLevel, Variant> = {
  low: 'down', medium: 'watch', high: 'accent', 'very-high': 'up',
};

export function ConfidenceBadge({ level, withIcon = true }: { level: ConfidenceLevel; withIcon?: boolean }) {
  const s = VARIANT_STYLE[CONFIDENCE_VARIANT[level]];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium"
      style={{ backgroundColor: s.bg, border: `1px solid ${s.border}`, color: s.color, letterSpacing: '-0.005em' }}
    >
      {withIcon && <ShieldCheck size={10} strokeWidth={2} />}
      {CONFIDENCE_LABEL[level]}
    </span>
  );
}

export function TrendBadge({ trend }: { trend: Trend }) {
  const map: Record<Trend, { label: string; variant: Variant }> = {
    up: { label: '↑ Trending up', variant: 'up' },
    flat: { label: '→ Flat', variant: 'neutral' },
    down: { label: '↓ Trending down', variant: 'down' },
  };
  const { label, variant } = map[trend];
  const s = VARIANT_STYLE[variant];
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-medium"
      style={{ backgroundColor: s.bg, border: `1px solid ${s.border}`, color: s.color, letterSpacing: '-0.005em' }}
    >
      {label}
    </span>
  );
}

/* Grounding chip — which system an answer drew from */
const SYSTEM_META: Record<DataSystem, { label: string; dot: string }> = {
  sellout: { label: 'Sell-out', dot: 'var(--accent)' },
  finance: { label: 'Finance', dot: 'var(--up)' },
  supply:  { label: 'Supply', dot: 'var(--watch)' },
};

export function SourceChip({ system }: { system: DataSystem }) {
  const m = SYSTEM_META[system];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2 py-[3px] text-[11px] font-medium"
      style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--border)', color: 'var(--secondary)' }}
    >
      <span className="w-[7px] h-[7px] rounded-full" style={{ backgroundColor: m.dot }} />
      {m.label}
    </span>
  );
}

export function toneStyle(tone: Tone) {
  const v: Record<Tone, Variant> = { up: 'up', down: 'down', watch: 'watch', accent: 'accent', neutral: 'neutral' };
  return VARIANT_STYLE[v[tone]];
}
