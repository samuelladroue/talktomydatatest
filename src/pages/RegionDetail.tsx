import {
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, ResponsiveContainer,
} from 'recharts';
import { ArrowLeft, ArrowRight, Sparkles, MapPin, Package } from 'lucide-react';
import type { PageId } from '../types';
import { REGION_DETAIL, REGIONS } from '../data';
import { DeltaBadge } from '../components/ui/Badge';

interface RegionDetailProps {
  regionId: string;
  navigate: (page: PageId, regionId?: string) => void;
}

const AXIS_TICK = { fontSize: 10.5, fill: '#8A8792' };

function TimelineTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-[10px] px-3 py-2 text-[11px]" style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--border)', boxShadow: '0 8px 24px -8px rgba(23,21,31,0.16)' }}>
      <div className="font-medium mb-0.5" style={{ color: 'var(--text)' }}>{label}</div>
      <div className="tabular" style={{ color: 'var(--secondary)' }}>${payload[0].value}M sell-out</div>
    </div>
  );
}

function ChannelTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name?: string; value?: number }> }) {
  if (!active || !payload || !payload.length) return null;
  const p = payload[0];
  return (
    <div className="rounded-[10px] px-3 py-2 text-[11px]" style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--border)', boxShadow: '0 8px 24px -8px rgba(23,21,31,0.16)' }}>
      <div className="font-medium mb-0.5" style={{ color: 'var(--text)' }}>{p.name}</div>
      <div className="tabular" style={{ color: 'var(--secondary)' }}>{p.value}% of sell-out</div>
    </div>
  );
}

export default function RegionDetail({ regionId, navigate }: RegionDetailProps) {
  // The body stays the Americas exemplar regardless of which region chip is active.
  const d = REGION_DETAIL;
  const activeId = d.id;
  // regionId is part of the demo navigation contract; reference it harmlessly.
  void regionId;

  return (
    <div className="px-8 pt-7 pb-12 max-w-5xl mx-auto animate-fade-in">
      {/* Back link */}
      <button
        onClick={() => navigate('segments')}
        className="inline-flex items-center gap-1.5 text-[12px] font-medium mb-4 transition-colors"
        style={{ color: 'var(--tertiary)' }}
        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-strong)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--tertiary)'; }}
      >
        <ArrowLeft size={13} strokeWidth={1.85} />
        Segments
      </button>

      {/* Region chips */}
      <div className="flex flex-wrap gap-1.5 mb-6">
        {REGIONS.map(r => {
          const active = r.id === activeId;
          return (
            <button
              key={r.id}
              onClick={() => { if (!active) navigate('region-detail', r.id); }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium transition-all duration-200"
              style={active
                ? { backgroundColor: 'var(--accent)', border: '1px solid var(--accent)', color: '#fff' }
                : { backgroundColor: 'var(--panel)', border: '1px solid var(--border)', color: 'var(--secondary)' }}
              onMouseEnter={(e) => { if (!active) { e.currentTarget.style.borderColor = 'var(--accent-soft-border)'; e.currentTarget.style.color = 'var(--text)'; } }}
              onMouseLeave={(e) => { if (!active) { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--secondary)'; } }}
            >
              <span className="w-[7px] h-[7px] rounded-full" style={{ backgroundColor: active ? 'rgba(255,255,255,0.8)' : r.color }} />
              {r.name}
            </button>
          );
        })}
      </div>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-7">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
            <h1 className="text-[22px] font-semibold leading-none" style={{ color: 'var(--text)', letterSpacing: '-0.028em' }}>{d.name}</h1>
            <span className="text-[11.5px] font-mono font-medium px-1.5 py-0.5 rounded-[6px]" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border-subtle)', color: 'var(--accent-strong)' }}>{d.code}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[12px]" style={{ color: 'var(--tertiary)' }}>
            <MapPin size={12} strokeWidth={1.75} />
            <span>Regional lead: <span style={{ color: 'var(--secondary)' }}>{d.lead}</span></span>
          </div>
        </div>
        <button
          onClick={() => navigate('ask-netter')}
          className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-[12.5px] font-medium flex-shrink-0"
        >
          <Sparkles size={13} strokeWidth={1.75} style={{ color: 'var(--accent)' }} />
          Ask Netter about {d.name}
        </button>
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {d.kpis.map(k => (
          <div key={k.id} className="card px-4 py-3.5">
            <div className="text-[11px] mb-2" style={{ color: 'var(--tertiary)' }}>{k.label}</div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-[21px] font-semibold leading-none tabular tracking-tightest" style={{ color: 'var(--text)' }}>{k.value}</span>
              {k.delta !== undefined && k.delta !== 0 && <DeltaBadge value={k.delta} />}
            </div>
            {k.sub && <div className="text-[11px] mt-2" style={{ color: 'var(--tertiary)' }}>{k.sub}</div>}
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="card px-5 py-4 mb-6">
        <div className="mono-label mb-2">Quarter summary</div>
        <p className="text-[13px] leading-relaxed max-w-prose" style={{ color: 'var(--secondary)' }}>{d.summary}</p>
      </div>

      {/* Two columns: timeline + channel mix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 mb-6">
        {/* Sell-out timeline */}
        <div className="card p-4 lg:col-span-7">
          <div className="text-[12.5px] font-medium" style={{ color: 'var(--text)' }}>Monthly sell-out</div>
          <div className="text-[11px] mt-0.5 mb-2" style={{ color: 'var(--tertiary)' }}>Net sell-out by month, USD millions</div>
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={d.timeline} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="#EAE9F0" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#8A8792' }} axisLine={false} tickLine={false} interval={0} />
              <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: '#F4F4F8' }} content={<TimelineTooltip />} />
              <Bar dataKey="sellout" radius={[5, 5, 0, 0]} maxBarSize={44} animationDuration={700} fill="#6D5EE6" />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 pt-3 divide-y" style={{ borderTop: '1px solid var(--border-subtle)', borderColor: 'var(--border-subtle)' }}>
            {d.timeline.map(t => (
              <div key={t.date} className="flex items-start gap-3 py-2">
                <div className="flex items-baseline gap-2 w-[120px] flex-shrink-0">
                  <span className="text-[11.5px] font-medium" style={{ color: 'var(--secondary)' }}>{t.date}</span>
                  <span className="text-[11.5px] font-medium tabular" style={{ color: 'var(--accent-strong)' }}>${t.sellout}M</span>
                </div>
                <span className="text-[11.5px] leading-relaxed" style={{ color: 'var(--tertiary)' }}>{t.note}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Channel mix donut */}
        <div className="card p-4 lg:col-span-5">
          <div className="text-[12.5px] font-medium" style={{ color: 'var(--text)' }}>Channel mix</div>
          <div className="text-[11px] mt-0.5 mb-1" style={{ color: 'var(--tertiary)' }}>Share of sell-out by channel</div>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie
                data={d.channels}
                dataKey="value"
                nameKey="channel"
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={62}
                paddingAngle={2}
                stroke="#FFFFFF"
                strokeWidth={2}
                animationDuration={700}
              >
                {d.channels.map((c, i) => <Cell key={i} fill={c.color} />)}
              </Pie>
              <Tooltip content={<ChannelTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1.5">
            {d.channels.map(c => (
              <div key={c.channel} className="flex items-center gap-2 text-[11.5px]">
                <span className="w-[9px] h-[9px] rounded-[3px] flex-shrink-0" style={{ backgroundColor: c.color }} />
                <span className="flex-1" style={{ color: 'var(--secondary)' }}>{c.channel}</span>
                <span className="font-medium tabular" style={{ color: 'var(--text)' }}>{c.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top SKUs */}
      <div className="card overflow-hidden mb-2">
        <div className="flex items-center gap-1.5 px-5 py-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <Package size={13} strokeWidth={1.75} style={{ color: 'var(--tertiary)' }} />
          <span className="text-[12.5px] font-medium" style={{ color: 'var(--text)' }}>Top SKUs</span>
          <span className="text-[11px] ml-1" style={{ color: 'var(--tertiary)' }}>Q3 units, YoY change</span>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <th className="mono-label font-normal px-5 py-2">SKU</th>
              <th className="mono-label font-normal px-5 py-2 text-right">Units</th>
              <th className="mono-label font-normal px-5 py-2 text-right">YoY</th>
            </tr>
          </thead>
          <tbody>
            {d.topSkus.map((s, i) => (
              <tr key={s.sku} style={i < d.topSkus.length - 1 ? { borderBottom: '1px solid var(--border-subtle)' } : undefined}>
                <td className="px-5 py-2.5 text-[12.5px] font-medium" style={{ color: 'var(--text)' }}>{s.sku}</td>
                <td className="px-5 py-2.5 text-[12.5px] tabular text-right" style={{ color: 'var(--secondary)' }}>{s.units}</td>
                <td className="px-5 py-2.5 text-right">
                  <span className="inline-flex justify-end">
                    <DeltaBadge value={s.delta} />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 text-[10.5px]" style={{ color: 'var(--quaternary)' }}>
        Synthetic demo data — figures are illustrative.
      </div>
    </div>
  );
}
