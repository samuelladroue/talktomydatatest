import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowRight } from 'lucide-react';
import type { Kpi, NextStep } from '../types';
import { DeltaBadge, toneStyle } from './ui/Badge';

export interface DashboardSpec {
  kpis: Kpi[];
  barTitle: string;
  barSubtitle?: string;
  barData: { region: string; value: number; color?: string }[];
  barUnit?: string;
  growthTitle: string;
  growthSubtitle?: string;
  growthData: { region: string; value: number }[];
  steps: NextStep[];
  stepsTitle?: string;
}

const AXIS_TICK = { fontSize: 10.5, fill: 'var(--tertiary)' };

function ChartTooltip({ active, payload, label, unit }: { active?: boolean; payload?: Array<{ value: number }>; label?: string; unit?: string }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-[10px] px-3 py-2 text-[11px]" style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--border)', boxShadow: '0 8px 24px -8px rgba(23,21,31,0.16)' }}>
      <div className="font-medium mb-0.5" style={{ color: 'var(--text)' }}>{label}</div>
      <div className="tabular" style={{ color: 'var(--secondary)' }}>{unit === '$M' ? `$${payload[0].value}M` : payload[0].value}{unit && unit !== '$M' ? unit : ''}</div>
    </div>
  );
}

function KpiTile({ kpi }: { kpi: Kpi }) {
  return (
    <div className="card px-3.5 py-3">
      <div className="text-[11px] mb-1.5" style={{ color: 'var(--tertiary)' }}>{kpi.label}</div>
      <div className="flex items-baseline gap-2 flex-wrap">
        <span className="text-[21px] font-semibold leading-none tabular tracking-tightest" style={{ color: 'var(--text)' }}>{kpi.value}</span>
        {kpi.delta !== undefined && kpi.delta !== 0 && <DeltaBadge value={kpi.delta} />}
      </div>
      {kpi.sub && <div className="text-[11px] mt-1.5" style={{ color: 'var(--tertiary)' }}>{kpi.sub}</div>}
    </div>
  );
}

/* Hand-built signed horizontal growth bars (cleaner than recharts for +/- labels) */
function GrowthBars({ data }: { data: { region: string; value: number }[] }) {
  const max = Math.max(...data.map(d => Math.abs(d.value)), 1);
  return (
    <div className="space-y-2.5">
      {data.map((d, i) => {
        const up = d.value >= 0;
        const pct = (Math.abs(d.value) / max) * 100;
        return (
          <div key={d.region} className="flex items-center gap-2.5 animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
            <span className="text-[11.5px] w-20 flex-shrink-0 truncate" style={{ color: 'var(--secondary)' }}>{d.region}</span>
            <div className="flex-1 h-[18px] rounded-[5px] overflow-hidden relative" style={{ backgroundColor: 'var(--surface)' }}>
              <div
                className="h-full rounded-[5px] progress-bar"
                style={{ width: `${pct}%`, backgroundColor: up ? 'var(--accent-lilac)' : 'var(--down)' , opacity: up ? 1 : 0.85 }}
              />
            </div>
            <span className="text-[11.5px] font-medium tabular w-12 text-right flex-shrink-0" style={{ color: up ? 'var(--up-strong)' : 'var(--down-strong)', fontVariantNumeric: 'tabular-nums' }}>
              {up ? '+' : ''}{d.value.toFixed(1)}%
            </span>
          </div>
        );
      })}
    </div>
  );
}

function StepItem({ step, index }: { step: NextStep; index: number }) {
  const s = toneStyle(step.tone);
  return (
    <div className="flex items-start gap-2.5 py-2 animate-slide-up" style={{ animationDelay: `${index * 70}ms` }}>
      <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10.5px] font-semibold flex-shrink-0 mt-0.5 tabular"
        style={{ backgroundColor: s.bg, border: `1px solid ${s.border}`, color: s.color }}>
        {index + 1}
      </span>
      <div className="min-w-0">
        <div className="text-[12px] font-medium leading-snug" style={{ color: 'var(--text)' }}>{step.title}</div>
        <div className="text-[11px] leading-relaxed mt-0.5" style={{ color: 'var(--tertiary)' }}>{step.detail}</div>
        <span className="inline-flex items-center mt-1.5 text-[10.5px] font-medium rounded-full px-1.5 py-0.5 tabular"
          style={{ backgroundColor: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
          {step.impact}
        </span>
      </div>
    </div>
  );
}

export default function AnalyticsDashboard(spec: DashboardSpec) {
  const { kpis, barTitle, barSubtitle, barData, barUnit, growthTitle, growthSubtitle, growthData, steps, stepsTitle = 'Recommended next steps' } = spec;
  return (
    <div className="rounded-[16px] p-4 mt-4 animate-slide-up" style={{ backgroundColor: 'var(--bg-muted)', border: '1px solid var(--border-subtle)' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3 px-0.5">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
          <span className="text-[12px] font-medium" style={{ color: 'var(--text)' }}>Live analytics</span>
        </div>
        <span className="mono-label">{barUnit === '$M' ? 'USD millions' : 'auto-generated'}</span>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-3">
        {kpis.map(k => <KpiTile key={k.id} kpi={k} />)}
      </div>

      {/* Charts + next steps */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
        {/* Bar chart */}
        <div className="card p-4 lg:col-span-5">
          <div className="text-[12px] font-medium" style={{ color: 'var(--text)' }}>{barTitle}</div>
          {barSubtitle && <div className="text-[11px] mt-0.5 mb-2" style={{ color: 'var(--tertiary)' }}>{barSubtitle}</div>}
          <ResponsiveContainer width="100%" height={158}>
            <BarChart data={barData} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="var(--border-subtle)" vertical={false} />
              <XAxis dataKey="region" tick={{ fontSize: 9.5, fill: 'var(--tertiary)' }} axisLine={false} tickLine={false} interval={0} />
              <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: 'var(--surface)' }} content={<ChartTooltip unit={barUnit} />} />
              <Bar dataKey="value" radius={[5, 5, 0, 0]} maxBarSize={34} animationDuration={700}>
                {barData.map((d, i) => <Cell key={i} fill={d.color ?? 'var(--accent)'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Growth bars */}
        <div className="card p-4 lg:col-span-4">
          <div className="text-[12px] font-medium" style={{ color: 'var(--text)' }}>{growthTitle}</div>
          {growthSubtitle && <div className="text-[11px] mt-0.5" style={{ color: 'var(--tertiary)' }}>{growthSubtitle}</div>}
          <div className="mt-3">
            <GrowthBars data={growthData} />
          </div>
        </div>

        {/* Next steps */}
        <div className="card p-4 lg:col-span-3">
          <div className="text-[12px] font-medium mb-1.5 flex items-center gap-1.5" style={{ color: 'var(--text)' }}>
            {stepsTitle}
          </div>
          <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {steps.map((s, i) => <StepItem key={s.id} step={s} index={i} />)}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 mt-3 px-0.5">
        <ArrowRight size={11} strokeWidth={1.75} style={{ color: 'var(--quaternary)' }} />
        <span className="text-[10.5px]" style={{ color: 'var(--quaternary)' }}>Generated from the question. Synthetic demo data — figures are illustrative.</span>
      </div>
    </div>
  );
}
