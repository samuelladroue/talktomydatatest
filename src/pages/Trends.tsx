import { useState, useEffect } from 'react';
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { X, ArrowUpRight, TrendingUp } from 'lucide-react';
import { TREND_SERIES, CHANNEL_MIX, SELLOUT_BY_REGION, TOTAL_YOY } from '../data';

/* ── palette (concrete hex; var() unreliable inside recharts SVG) ── */
const VIOLET = '#6D5EE6';
const VIOLET_400 = '#9384EC';
const LILAC = '#B9AEF2';
const UP = '#0E9F6E';
const WATCH = '#E08600';
const GRID = '#EAE9F0';
const AXIS = '#8A8792';

const AXIS_TICK = { fontSize: 10, fill: AXIS };

/* ── shared tooltip: white card, thin border, small ── */
function ChartTooltip({
  active, payload, label, unit, prefix,
}: {
  active?: boolean;
  payload?: Array<{ value: number; name?: string; color?: string; payload?: Record<string, unknown> }>;
  label?: string;
  unit?: string;
  prefix?: string;
}) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div
      className="rounded-[9px] px-2.5 py-2 text-[11px]"
      style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--border)', boxShadow: '0 8px 24px -10px rgba(23,21,31,0.18)' }}
    >
      {label && <div className="font-medium mb-1 text-[11px]" style={{ color: 'var(--text)' }}>{label}</div>}
      <div className="space-y-0.5">
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-1.5 tabular" style={{ color: 'var(--secondary)' }}>
            {p.color && <span className="w-[7px] h-[7px] rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />}
            {p.name && payload.length > 1 && <span className="text-[10.5px]" style={{ color: 'var(--tertiary)' }}>{p.name}</span>}
            <span className="font-medium" style={{ fontVariantNumeric: 'tabular-nums', color: 'var(--text)' }}>
              {prefix ?? ''}{p.value}{unit ?? ''}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── drill panel content per chart ── */
interface Drill {
  title: string;
  bigValue: string;
  badge?: { text: string; tone: 'up' | 'down' | 'watch' | 'accent' };
  note: string;
}

const BADGE_TONE: Record<NonNullable<Drill['badge']>['tone'], { bg: string; border: string; color: string }> = {
  up: { bg: 'var(--up-soft)', border: 'var(--up-soft-border)', color: 'var(--up-strong)' },
  down: { bg: 'var(--down-soft)', border: 'var(--down-soft-border)', color: 'var(--down-strong)' },
  watch: { bg: 'var(--watch-soft)', border: 'var(--watch-soft-border)', color: 'var(--watch-strong)' },
  accent: { bg: 'var(--accent-soft)', border: 'var(--accent-soft-border)', color: 'var(--accent-strong)' },
};

/* ── card shell: title + sub + value pill, clickable, hosts a chart ── */
function ChartCard({
  title, sub, valuePill, span, onOpen, children,
}: {
  title: string;
  sub?: string;
  valuePill?: { text: string; tone: 'up' | 'down' | 'watch' | 'accent' };
  span?: boolean;
  onOpen: () => void;
  children: React.ReactNode;
}) {
  const pill = valuePill ? BADGE_TONE[valuePill.tone] : null;
  return (
    <button
      onClick={onOpen}
      className={`card card-interactive p-4 text-left flex flex-col ${span ? 'col-span-2' : ''}`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <div className="text-[12.5px] font-medium leading-tight" style={{ color: 'var(--text)' }}>{title}</div>
          {sub && <div className="text-[11px] mt-0.5" style={{ color: 'var(--tertiary)' }}>{sub}</div>}
        </div>
        {pill && valuePill && (
          <span
            className="inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10.5px] font-medium tabular flex-shrink-0"
            style={{ backgroundColor: pill.bg, border: `1px solid ${pill.border}`, color: pill.color, fontVariantNumeric: 'tabular-nums' }}
          >
            {valuePill.tone === 'up' && <ArrowUpRight size={10} strokeWidth={2.25} />}
            {valuePill.text}
          </span>
        )}
      </div>
      <div className="flex-1">{children}</div>
    </button>
  );
}

export default function Trends() {
  const [drill, setDrill] = useState<Drill | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDrill(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const channelTotal = CHANNEL_MIX.reduce((a, c) => a + c.value, 0);

  return (
    <div className="px-8 pt-7 pb-12 max-w-6xl mx-auto" style={{ backgroundColor: 'var(--bg)' }}>
      {/* Header */}
      <div className="flex items-end justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <TrendingUp size={15} strokeWidth={1.85} style={{ color: 'var(--accent)' }} />
            <h1 className="text-[22px] font-semibold leading-none tracking-tightest" style={{ color: 'var(--text)' }}>Trends</h1>
          </div>
          <p className="text-[13px]" style={{ color: 'var(--tertiary)' }}>How Q3 built, month by month.</p>
        </div>
        <span className="mono-label">Jan – Sep 2026</span>
      </div>

      {/* Chart grid */}
      <div className="grid grid-cols-3 gap-4">
        {/* HERO: Q3 sell-out by month */}
        <ChartCard
          title="Q3 sell-out by month"
          sub="Net sell-out, $M"
          valuePill={{ text: `+${TOTAL_YOY.toFixed(1)}% YoY`, tone: 'up' }}
          span
          onOpen={() => setDrill({
            title: 'Q3 sell-out by month',
            bigValue: '$203M',
            badge: { text: `+${TOTAL_YOY.toFixed(1)}% YoY`, tone: 'up' },
            note: 'September closed the quarter at its high, up from $186M in July. The curve compounds month over month, led by the Americas and Asia Pacific, with a brief May dip that recovered fully by June.',
          })}
        >
          <ResponsiveContainer width="100%" height={188}>
            <AreaChart data={TREND_SERIES.sellout} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="grad-sellout" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={VIOLET} stopOpacity={0.18} />
                  <stop offset="100%" stopColor={VIOLET} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" stroke={GRID} vertical={false} />
              <XAxis dataKey="month" tick={AXIS_TICK} axisLine={false} tickLine={false} />
              <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={40} />
              <Tooltip cursor={{ stroke: GRID, strokeWidth: 1 }} content={<ChartTooltip unit="M" prefix="$" />} />
              <Area type="monotone" dataKey="value" stroke={VIOLET} strokeWidth={2} fill="url(#grad-sellout)" animationDuration={800} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Donut: channel mix */}
        <ChartCard
          title="Channel mix"
          sub="Share of sell-out"
          onOpen={() => setDrill({
            title: 'Channel mix',
            bigValue: '34%',
            badge: { text: 'Owned retail leads', tone: 'accent' },
            note: 'Owned retail and e-commerce together hold 63% of sell-out, and the owned mix is still expanding. Marketplace and distribution are the lower-margin tail and have been flat across the quarter.',
          })}
        >
          <div className="flex flex-col items-center">
            <ResponsiveContainer width="100%" height={132}>
              <PieChart>
                <Pie
                  data={CHANNEL_MIX}
                  dataKey="value"
                  nameKey="channel"
                  innerRadius={38}
                  outerRadius={60}
                  paddingAngle={2}
                  stroke="none"
                  animationDuration={800}
                >
                  {CHANNEL_MIX.map((c, i) => <Cell key={i} fill={c.color} />)}
                </Pie>
                <Tooltip content={<ChartTooltip unit="%" />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="w-full mt-2 space-y-1">
              {CHANNEL_MIX.map(c => (
                <div key={c.channel} className="flex items-center gap-2 text-[11px]">
                  <span className="w-[7px] h-[7px] rounded-full flex-shrink-0" style={{ backgroundColor: c.color }} />
                  <span className="flex-1 truncate" style={{ color: 'var(--secondary)' }}>{c.channel}</span>
                  <span className="font-medium tabular" style={{ color: 'var(--text)', fontVariantNumeric: 'tabular-nums' }}>
                    {Math.round((c.value / channelTotal) * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>

        {/* Attainment vs plan */}
        <ChartCard
          title="Attainment vs plan"
          sub="% of operating plan"
          valuePill={{ text: '101.4%', tone: 'up' }}
          onOpen={() => setDrill({
            title: 'Attainment vs plan',
            bigValue: '101.4%',
            badge: { text: 'Above plan', tone: 'up' },
            note: 'The company crossed 100% of plan in April and has held above it since, finishing September at 101.4%. The line is shallow but steady, masking Japan, which remains the one region below its own target.',
          })}
        >
          <ResponsiveContainer width="100%" height={150}>
            <AreaChart data={TREND_SERIES.planAttainment} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="grad-plan" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={VIOLET_400} stopOpacity={0.18} />
                  <stop offset="100%" stopColor={VIOLET_400} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" stroke={GRID} vertical={false} />
              <XAxis dataKey="month" tick={AXIS_TICK} axisLine={false} tickLine={false} />
              <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={40} domain={[96, 102]} />
              <Tooltip cursor={{ stroke: GRID, strokeWidth: 1 }} content={<ChartTooltip unit="%" />} />
              <Area type="monotone" dataKey="value" stroke={VIOLET_400} strokeWidth={2} fill="url(#grad-plan)" animationDuration={800} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Multi-line: regional sell-out */}
        <ChartCard
          title="Regional sell-out, $M"
          sub="Monthly net sell-out by region"
          span
          onOpen={() => setDrill({
            title: 'Regional sell-out',
            bigValue: 'Americas leads',
            badge: { text: 'Japan diverging', tone: 'down' },
            note: 'The Americas and Asia Pacific both compound through the quarter, with Asia Pacific the steeper of the two. Japan runs the opposite way, sliding from $18M in January to $13M in September, a structural softness in the mid-tier line.',
          })}
        >
          <ResponsiveContainer width="100%" height={188}>
            <LineChart margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke={GRID} vertical={false} />
              <XAxis dataKey="month" type="category" allowDuplicatedCategory={false} tick={AXIS_TICK} axisLine={false} tickLine={false} />
              <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={40} />
              <Tooltip cursor={{ stroke: GRID, strokeWidth: 1 }} content={<ChartTooltip unit="M" prefix="$" />} />
              <Legend
                iconType="plainline"
                wrapperStyle={{ fontSize: 11, color: AXIS, paddingTop: 4 }}
              />
              <Line data={TREND_SERIES.americas} dataKey="value" name="Americas" stroke={VIOLET} strokeWidth={2} dot={false} animationDuration={800} />
              <Line data={TREND_SERIES.apac} dataKey="value" name="Asia Pacific" stroke={LILAC} strokeWidth={2} dot={false} animationDuration={800} />
              <Line data={TREND_SERIES.japan} dataKey="value" name="Japan" stroke={WATCH} strokeWidth={2} dot={false} animationDuration={800} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Bar: sell-out by region */}
        <ChartCard
          title="Sell-out by region"
          sub="Q3 net sell-out, $M"
          onOpen={() => setDrill({
            title: 'Sell-out by region',
            bigValue: '$612M',
            badge: { text: 'Americas top region', tone: 'accent' },
            note: 'The Americas carries the largest single share of Q3 sell-out at $612M, ahead of Europe and Asia Pacific. Japan and the smaller markets make up the tail. This view is cumulative for the quarter rather than monthly.',
          })}
        >
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={SELLOUT_BY_REGION} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke={GRID} vertical={false} />
              <XAxis dataKey="region" tick={{ fontSize: 9, fill: AXIS }} axisLine={false} tickLine={false} interval={0} />
              <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={40} />
              <Tooltip cursor={{ fill: 'var(--surface)' }} content={<ChartTooltip unit="M" prefix="$" />} />
              <Bar dataKey="value" radius={[5, 5, 0, 0]} maxBarSize={32} animationDuration={700}>
                {SELLOUT_BY_REGION.map((d, i) => <Cell key={i} fill={d.color ?? VIOLET} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Area: weeks of supply */}
        <ChartCard
          title="Weeks of supply"
          sub="Network average, weeks"
          valuePill={{ text: 'Tightening', tone: 'watch' }}
          onOpen={() => setDrill({
            title: 'Weeks of supply',
            bigValue: '5.9 wk',
            badge: { text: 'Tightening', tone: 'watch' },
            note: 'Weeks of supply has fallen steadily from 9.1 in January to 5.9 in September as sell-out outran replenishment. Falling cover is healthy until it crosses the floor; Asia Pacific is now the region to watch ahead of the holiday launch.',
          })}
        >
          <ResponsiveContainer width="100%" height={150}>
            <AreaChart data={TREND_SERIES.inventoryWeeks} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="grad-supply" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={WATCH} stopOpacity={0.18} />
                  <stop offset="100%" stopColor={WATCH} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" stroke={GRID} vertical={false} />
              <XAxis dataKey="month" tick={AXIS_TICK} axisLine={false} tickLine={false} />
              <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={40} domain={[5, 10]} />
              <Tooltip cursor={{ stroke: GRID, strokeWidth: 1 }} content={<ChartTooltip unit=" wk" />} />
              <Area type="monotone" dataKey="value" stroke={WATCH} strokeWidth={2} fill="url(#grad-supply)" animationDuration={800} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Area: gross margin */}
        <ChartCard
          title="Gross margin"
          sub="Blended, %"
          valuePill={{ text: '38.6%', tone: 'up' }}
          onOpen={() => setDrill({
            title: 'Gross margin',
            bigValue: '38.6%',
            badge: { text: '+120 bps YTD', tone: 'up' },
            note: 'Blended gross margin has expanded gently all year, from 37.4% in January to 38.6% in September, as the mix shifted toward owned channels. Europe is the drag, giving back roughly 120 bps on deeper promotions, offset by improving Asia Pacific mix.',
          })}
        >
          <ResponsiveContainer width="100%" height={150}>
            <AreaChart data={TREND_SERIES.grossMargin} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="grad-margin" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={UP} stopOpacity={0.18} />
                  <stop offset="100%" stopColor={UP} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" stroke={GRID} vertical={false} />
              <XAxis dataKey="month" tick={AXIS_TICK} axisLine={false} tickLine={false} />
              <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={40} domain={[37, 39]} />
              <Tooltip cursor={{ stroke: GRID, strokeWidth: 1 }} content={<ChartTooltip unit="%" />} />
              <Area type="monotone" dataKey="value" stroke={UP} strokeWidth={2} fill="url(#grad-margin)" animationDuration={800} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Footer */}
      <div className="mt-6 text-[10.5px]" style={{ color: 'var(--quaternary)' }}>
        Synthetic demo data — figures are illustrative.
      </div>

      {/* Drill-down side panel */}
      {drill && (
        <>
          <div
            className="fixed inset-0 z-30 animate-fade-in"
            style={{ backgroundColor: 'rgba(23,21,31,0.20)', backdropFilter: 'blur(2px)' }}
            onClick={() => setDrill(null)}
          />
          <div
            className="fixed right-0 top-14 bottom-0 w-80 z-40 flex flex-col animate-slide-up"
            style={{ backgroundColor: 'var(--panel)', borderLeft: '1px solid var(--border)', boxShadow: '-16px 0 40px -12px rgba(23,21,31,0.14)' }}
          >
            <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <span className="mono-label">Trend detail</span>
              <button
                onClick={() => setDrill(null)}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                style={{ color: 'var(--tertiary)' }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--surface)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                <X size={14} strokeWidth={1.75} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-5">
              <div className="text-[13px] font-medium mb-3" style={{ color: 'var(--text)' }}>{drill.title}</div>
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                <span className="text-[30px] font-semibold leading-none tabular tracking-tightest" style={{ color: 'var(--text)', fontVariantNumeric: 'tabular-nums' }}>
                  {drill.bigValue}
                </span>
                {drill.badge && (
                  <span
                    className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10.5px] font-medium tabular"
                    style={{
                      backgroundColor: BADGE_TONE[drill.badge.tone].bg,
                      border: `1px solid ${BADGE_TONE[drill.badge.tone].border}`,
                      color: BADGE_TONE[drill.badge.tone].color,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {drill.badge.tone === 'up' && <ArrowUpRight size={10} strokeWidth={2.25} />}
                    {drill.badge.text}
                  </span>
                )}
              </div>
              <p className="text-[12.5px] leading-relaxed mb-5" style={{ color: 'var(--secondary)' }}>{drill.note}</p>
              <div
                className="rounded-[8px] px-3 py-2.5 text-[11px] italic leading-relaxed"
                style={{ backgroundColor: 'var(--watch-soft)', border: '1px solid var(--watch-soft-border)', color: 'var(--watch-strong)' }}
              >
                Synthetic demo data. Figures are illustrative and should not be used for reporting.
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
