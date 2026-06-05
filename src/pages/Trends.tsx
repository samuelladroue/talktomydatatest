import { useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { TrendingUp, TrendingDown, Users, X } from 'lucide-react';
import {
  TREND_DATA, COHORT_COMPARE_DATA, RISK_DISTRIBUTION, THEME_FREQUENCY, CASELOAD_DATA
} from '../data';

const CHART_COLORS = {
  blue: '#3B82F6',
  teal: '#14B8A6',
  violet: '#8B5CF6',
  amber: '#F59E0B',
  red: '#EF4444',
  emerald: '#10B981',
  slate: '#64748B',
};

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{name: string; value: number; color: string}>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="rounded-[10px] p-3 text-[11px]"
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid rgba(15,23,42,0.08)',
          boxShadow: '0 8px 24px -8px rgba(15,23,42,0.18)',
        }}
      >
        <div className="font-medium mb-2" style={{ color: '#0F172A' }}>{label}</div>
        {payload.map((p) => (
          <div key={p.name} className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
            <span style={{ color: '#94A3B8' }}>{p.name}:</span>
            <span className="font-medium" style={{ color: '#0F172A' }}>{p.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

interface DrillDown {
  title: string;
  value: string;
  trend: 'up' | 'down' | 'stable';
  note: string;
}

const AXIS_TICK = { fontSize: 10, fill: '#94A3B8' };
const AXIS_TICK_SM = { fontSize: 9.5, fill: '#94A3B8' };

export default function Trends() {
  const [drillDown, setDrillDown] = useState<DrillDown | null>(null);

  const showDrill = (d: DrillDown) => setDrillDown(d);

  return (
    <div className="px-8 py-8 relative">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tightest" style={{ color: '#0F172A' }}>Trends</h1>
          <p className="text-[13px] mt-1" style={{ color: '#64748B' }}>
            Longitudinal patterns extracted from 250 clinical notes across 80 patients.
          </p>
        </div>
        <span className="text-[11.5px]" style={{ color: '#94A3B8' }}>Nov 2025 — May 2026</span>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Anxiety trend - hero chart */}
        <div
          className="col-span-2 card card-interactive p-5"
          onClick={() => showDrill({ title: 'Anxiety Escalation', value: '+94%', trend: 'up', note: 'Patients with documented anxiety escalation signals have nearly doubled since November 2025, driven primarily by the Anxiety Therapy and Postpartum cohorts.' })}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-[13px] font-medium" style={{ color: '#0F172A' }}>Anxiety Escalation Signals</div>
              <div className="text-[11.5px] mt-0.5" style={{ color: '#94A3B8' }}>Patients with documented worsening — by month</div>
            </div>
            <div
              className="flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium"
              style={{ backgroundColor: 'rgba(239,68,68,0.06)', color: '#B91C1C', border: '1px solid rgba(239,68,68,0.18)' }}
            >
              <TrendingUp size={11} strokeWidth={1.75} />
              +94% vs Nov
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={TREND_DATA.anxietyTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.blue} stopOpacity={0.18} />
                  <stop offset="95%" stopColor={CHART_COLORS.blue} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="month" tick={AXIS_TICK} axisLine={false} tickLine={false} />
              <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" name="Patients" stroke={CHART_COLORS.blue} strokeWidth={1.75} fill="url(#blueGrad)" dot={{ fill: CHART_COLORS.blue, r: 2.5, strokeWidth: 0 }} activeDot={{ r: 4, strokeWidth: 2, stroke: '#FFFFFF' }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Risk distribution */}
        <div
          className="card card-interactive p-5"
          onClick={() => showDrill({ title: 'Risk Distribution', value: '23 rising', trend: 'up', note: '29% of patients currently show high or critical risk signals. Rising acuity is concentrated in the Anxiety and Postpartum cohorts.' })}
        >
          <div className="mb-3">
            <div className="text-[13px] font-medium" style={{ color: '#0F172A' }}>Patients by Risk Level</div>
            <div className="text-[11.5px] mt-0.5" style={{ color: '#94A3B8' }}>Current snapshot — 80 patients</div>
          </div>
          <ResponsiveContainer width="100%" height={130}>
            <PieChart>
              <Pie data={RISK_DISTRIBUTION} cx="50%" cy="50%" innerRadius={38} outerRadius={60} paddingAngle={2} dataKey="value" strokeWidth={0}>
                {RISK_DISTRIBUTION.map(entry => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => [v, 'patients']} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {RISK_DISTRIBUTION.map(({ name, value, color }) => (
              <div key={name} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-[10.5px]" style={{ color: '#64748B' }}>{name}: <strong style={{ color: '#0F172A' }}>{value}</strong></span>
              </div>
            ))}
          </div>
        </div>

        {/* Sleep disruption */}
        <div
          className="card card-interactive p-5"
          onClick={() => showDrill({ title: 'Sleep Disruption', value: '+121%', trend: 'up', note: 'Sleep disruption mentions have more than doubled since November. This pattern correlates strongly with rising acuity across both Postpartum and Anxiety cohorts.' })}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-[13px] font-medium" style={{ color: '#0F172A' }}>Sleep Disruption</div>
              <div className="text-[11.5px] mt-0.5" style={{ color: '#94A3B8' }}>Mentions over time</div>
            </div>
            <TrendingUp size={12} strokeWidth={1.75} style={{ color: CHART_COLORS.violet }} />
          </div>
          <ResponsiveContainer width="100%" height={130}>
            <AreaChart data={TREND_DATA.sleepDisruption} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="violetGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.violet} stopOpacity={0.18} />
                  <stop offset="95%" stopColor={CHART_COLORS.violet} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="month" tick={AXIS_TICK_SM} axisLine={false} tickLine={false} />
              <YAxis tick={AXIS_TICK_SM} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" name="Patients" stroke={CHART_COLORS.violet} strokeWidth={1.75} fill="url(#violetGrad)" dot={{ fill: CHART_COLORS.violet, r: 2, strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Cohort comparison */}
        <div
          className="col-span-2 card card-interactive p-5"
          onClick={() => showDrill({ title: 'Cohort Comparison', value: '42% higher sleep', trend: 'stable', note: 'Postpartum patients show significantly higher sleep disruption and nighttime anxiety, while Anxiety Therapy patients show higher missed appointment rates and work stress signals.' })}
        >
          <div className="mb-4">
            <div className="text-[13px] font-medium" style={{ color: '#0F172A' }}>Postpartum vs Anxiety Therapy — Signal Comparison</div>
            <div className="text-[11.5px] mt-0.5" style={{ color: '#94A3B8' }}>% of cohort patients with documented signal</div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={COHORT_COMPARE_DATA} margin={{ top: 5, right: 10, left: -20, bottom: 5 }} barGap={4}>
              <CartesianGrid strokeDasharray="2 4" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="metric" tick={AXIS_TICK_SM} axisLine={false} tickLine={false} />
              <YAxis tick={AXIS_TICK_SM} axisLine={false} tickLine={false} unit="%" />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px', color: '#64748B' }} iconType="circle" iconSize={8} />
              <Bar dataKey="postpartum" name="Postpartum MH" fill={CHART_COLORS.violet} radius={[4, 4, 0, 0]} maxBarSize={26} />
              <Bar dataKey="anxiety" name="Anxiety Therapy" fill={CHART_COLORS.blue} radius={[4, 4, 0, 0]} maxBarSize={26} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Medication adherence */}
        <div
          className="card card-interactive p-5"
          onClick={() => showDrill({ title: 'Medication Adherence Issues', value: '+83%', trend: 'up', note: 'Medication adherence concerns are increasing across all cohorts, with Medication Management showing the highest concentration.' })}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-[13px] font-medium" style={{ color: '#0F172A' }}>Medication Adherence Issues</div>
              <div className="text-[11.5px] mt-0.5" style={{ color: '#94A3B8' }}>Patients flagged by month</div>
            </div>
            <TrendingUp size={12} strokeWidth={1.75} style={{ color: CHART_COLORS.amber }} />
          </div>
          <ResponsiveContainer width="100%" height={130}>
            <AreaChart data={TREND_DATA.medicationAdherence} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="amberGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.amber} stopOpacity={0.18} />
                  <stop offset="95%" stopColor={CHART_COLORS.amber} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="month" tick={AXIS_TICK_SM} axisLine={false} tickLine={false} />
              <YAxis tick={AXIS_TICK_SM} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" name="Patients" stroke={CHART_COLORS.amber} strokeWidth={1.75} fill="url(#amberGrad)" dot={{ fill: CHART_COLORS.amber, r: 2, strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Top themes */}
        <div
          className="col-span-2 card card-interactive p-5"
          onClick={() => showDrill({ title: 'Top Clinical Themes', value: 'Anxiety #1', trend: 'up', note: 'Anxiety escalation and sleep disruption are the two most frequently documented clinical themes, with significant overlap between them.' })}
        >
          <div className="mb-4">
            <div className="text-[13px] font-medium" style={{ color: '#0F172A' }}>Top Recurring Clinical Themes</div>
            <div className="text-[11.5px] mt-0.5" style={{ color: '#94A3B8' }}>By mention count across all notes</div>
          </div>
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={THEME_FREQUENCY} layout="vertical" margin={{ top: 0, right: 20, left: 60, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="#F1F5F9" horizontal={false} />
              <XAxis type="number" tick={AXIS_TICK_SM} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="theme" tick={{ fontSize: 10, fill: '#475569' }} axisLine={false} tickLine={false} width={100} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" name="Mentions" fill={CHART_COLORS.teal} radius={[0, 4, 4, 0]} maxBarSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Rising acuity caseloads */}
        <div
          className="card card-interactive p-5"
          onClick={() => showDrill({ title: 'Rising Acuity Caseloads', value: '23 patients', trend: 'up', note: 'Dr. Carter carries the highest concentration of rising-acuity patients. Caseload review recommended for equitable distribution.' })}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-[13px] font-medium" style={{ color: '#0F172A' }}>Rising Acuity Caseloads</div>
              <div className="text-[11.5px] mt-0.5" style={{ color: '#94A3B8' }}>By clinician</div>
            </div>
            <Users size={12} strokeWidth={1.75} style={{ color: '#94A3B8' }} />
          </div>
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={CASELOAD_DATA} margin={{ top: 0, right: 5, left: -25, bottom: 20 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="clinician" tick={{ fontSize: 9, fill: '#94A3B8' }} axisLine={false} tickLine={false} angle={-20} textAnchor="end" />
              <YAxis tick={AXIS_TICK_SM} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="rising" name="Rising" stackId="a" fill={CHART_COLORS.red} />
              <Bar dataKey="stable" name="Stable" stackId="a" fill={CHART_COLORS.slate} />
              <Bar dataKey="improving" name="Improving" stackId="a" fill={CHART_COLORS.emerald} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Missed appointments */}
        <div
          className="card card-interactive p-5"
          onClick={() => showDrill({ title: 'Missed Appointment Risk', value: '9 patients', trend: 'up', note: 'Missed appointments have been increasing since January. The April peak coincides with rising acuity signals in multiple cohorts.' })}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-[13px] font-medium" style={{ color: '#0F172A' }}>Missed Appointment Risk</div>
              <div className="text-[11.5px] mt-0.5" style={{ color: '#94A3B8' }}>Patients flagged by month</div>
            </div>
            <TrendingDown size={12} strokeWidth={1.75} style={{ color: CHART_COLORS.red }} />
          </div>
          <ResponsiveContainer width="100%" height={130}>
            <AreaChart data={TREND_DATA.missedAppointments} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="redGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.red} stopOpacity={0.18} />
                  <stop offset="95%" stopColor={CHART_COLORS.red} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="month" tick={AXIS_TICK_SM} axisLine={false} tickLine={false} />
              <YAxis tick={AXIS_TICK_SM} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" name="Patients" stroke={CHART_COLORS.red} strokeWidth={1.75} fill="url(#redGrad)" dot={{ fill: CHART_COLORS.red, r: 2, strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Drill-down side panel */}
      {drillDown && (
        <div
          className="fixed right-0 top-14 bottom-0 w-80 p-6 z-20 overflow-y-auto animate-slide-up"
          style={{
            backgroundColor: '#FFFFFF',
            borderLeft: '1px solid rgba(15,23,42,0.06)',
            boxShadow: '-12px 0 32px -8px rgba(15,23,42,0.06)',
          }}
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-[14px] font-semibold tracking-tight" style={{ color: '#0F172A' }}>{drillDown.title}</h3>
            <button
              onClick={() => setDrillDown(null)}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
              style={{ color: '#94A3B8' }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(15,23,42,0.04)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              <X size={14} strokeWidth={1.75} />
            </button>
          </div>
          <div
            className="text-[32px] font-semibold tracking-tightest leading-none mb-2"
            style={{ color: drillDown.trend === 'up' ? '#DC2626' : drillDown.trend === 'down' ? '#059669' : '#0F172A' }}
          >
            {drillDown.value}
          </div>
          <div className="flex items-center gap-1.5 mb-5">
            {drillDown.trend === 'up' ? <TrendingUp size={12} strokeWidth={1.75} style={{ color: '#DC2626' }} /> : drillDown.trend === 'down' ? <TrendingDown size={12} strokeWidth={1.75} style={{ color: '#059669' }} /> : null}
            <span className="text-[11.5px]" style={{ color: '#94A3B8' }}>{drillDown.trend === 'up' ? 'Rising trend' : drillDown.trend === 'down' ? 'Declining' : 'Stable'}</span>
          </div>
          <div
            className="p-4 rounded-[10px] text-[12.5px] leading-relaxed mb-5 text-balance"
            style={{ backgroundColor: '#FAFAFB', border: '1px solid rgba(15,23,42,0.05)', color: '#475569' }}
          >
            {drillDown.note}
          </div>
          <div className="space-y-2">
            <div className="text-[10px] font-medium uppercase tracking-[0.10em]" style={{ color: '#94A3B8' }}>Operational note</div>
            <div className="text-[11.5px] leading-relaxed" style={{ color: '#64748B' }}>
              This signal is derived from unstructured clinical note analysis. Review with clinical team before acting on operational recommendations.
            </div>
            <div
              className="mt-3 px-3 py-2 rounded-[8px]"
              style={{ backgroundColor: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.20)' }}
            >
              <div className="text-[11px] font-medium" style={{ color: '#B45309' }}>Synthetic demo data — not real patients</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
