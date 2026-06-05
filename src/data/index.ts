import type {
  Region, Kpi, NextStep, Dataset, DataRecord, Segment, AuditEntry, SeriesPoint,
} from '../types';

/* ════════════════════════════════════════════════════════════════════════
   Meridian — global consumer-electronics & accessories brand.
   All figures synthetic and deterministic. Q3 FY26 unless noted.
   Total Q3 sell-out = $1.62B (matches the hero answer).
   ════════════════════════════════════════════════════════════════════════ */

export const COMPANY = 'Meridian';
export const QUARTER = 'Q3 FY26';
export const PERIOD = 'Jul – Sep 2026';

// Region chart colors — violet family + amber for the watch region
const C_VIOLET = '#6D5EE6';
const C_VIOLET_400 = '#9384EC';
const C_LILAC = '#B9AEF2';
const C_AMBER = '#E08600';
const C_GREY = '#CDCBD8';

export const REGIONS: Region[] = [
  { id: 'amer', code: 'MER-AMER', name: 'Americas',     sellout: 612, yoy: 15.2, planVar:  4.1, margin: 41.8, trend: 'up',   color: C_VIOLET,     lead: 'D. Okafor' },
  { id: 'emea', code: 'MER-EMEA', name: 'Europe',       sellout: 438, yoy:  6.4, planVar: -1.8, margin: 38.2, trend: 'up',   color: C_VIOLET_400, lead: 'S. Lindqvist' },
  { id: 'apac', code: 'MER-APAC', name: 'Asia Pacific', sellout: 326, yoy: 18.4, planVar:  7.6, margin: 36.9, trend: 'up',   color: C_LILAC,      lead: 'R. Mehta' },
  { id: 'jpn',  code: 'MER-JPN',  name: 'Japan',        sellout: 142, yoy: -3.1, planVar: -6.2, margin: 34.1, trend: 'down', color: C_AMBER,      lead: 'K. Tanaka' },
  { id: 'row',  code: 'MER-ROW',  name: 'Other',        sellout: 102, yoy:  9.0, planVar:  1.2, margin: 33.4, trend: 'up',   color: C_GREY,       lead: 'L. Haddad' },
];

export const TOTAL_SELLOUT = REGIONS.reduce((s, r) => s + r.sellout, 0); // 1620 → $1.62B
export const TOTAL_YOY = 12.8;

/* ── Overview KPI tiles ───────────────────────────────────────────────── */
export const KPIS: Kpi[] = [
  { id: 'sellout', label: 'Q3 sell-out',     value: '$1.62B', delta: 12.8, sub: 'vs $1.44B last year',  tone: 'up' },
  { id: 'plan',    label: 'Attainment vs plan', value: '101.4%', delta: 1.4,  sub: '$22M above target',    tone: 'up' },
  { id: 'margin',  label: 'Gross margin',     value: '38.6%',  delta: 0.7,  sub: '+70 bps YoY',          tone: 'up' },
  { id: 'watch',   label: 'Region to watch',  value: 'Japan',  delta: -3.1, sub: 'Sell-out below plan',  tone: 'down' },
];

/* ── Chart datasets ───────────────────────────────────────────────────── */
export const SELLOUT_BY_REGION = REGIONS.map(r => ({ region: r.name, value: r.sellout, color: r.color }));
export const GROWTH_BY_REGION  = REGIONS.map(r => ({ region: r.name, value: r.yoy }));
export const MARGIN_BY_REGION  = REGIONS.map(r => ({ region: r.name, value: r.margin, color: r.color }));
export const PLAN_VARIANCE     = REGIONS.map(r => ({ region: r.name, value: r.planVar }));

export const CHANNEL_MIX = [
  { channel: 'Owned retail', value: 34, color: C_VIOLET },
  { channel: 'E-commerce',   value: 29, color: C_VIOLET_400 },
  { channel: 'Marketplace',  value: 21, color: C_LILAC },
  { channel: 'Distribution', value: 16, color: C_GREY },
];

// Revenue bridge last year → this year, $M contributions by region (signed)
export const REVENUE_BRIDGE = [
  { label: 'FY25 Q3', value: 1437, type: 'base' as const },
  { label: 'Americas', value: 81, type: 'delta' as const },
  { label: 'Europe', value: 26, type: 'delta' as const },
  { label: 'Asia Pacific', value: 51, type: 'delta' as const },
  { label: 'Japan', value: -5, type: 'delta' as const },
  { label: 'Other', value: 30, type: 'delta' as const },
  { label: 'FY26 Q3', value: 1620, type: 'total' as const },
];

/* ── Time series (Jan–Sep FY26) ───────────────────────────────────────── */
const M = (vals: number[]): SeriesPoint[] =>
  ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'].map((month, i) => ({ month, value: vals[i] }));

export const TREND_SERIES: Record<string, SeriesPoint[]> = {
  sellout:        M([148, 156, 162, 171, 168, 179, 186, 194, 203]),     // $M / month
  planAttainment: M([97.2, 98.1, 99.4, 100.2, 99.6, 100.8, 101.0, 101.2, 101.4]),
  grossMargin:    M([37.4, 37.6, 37.9, 38.0, 38.1, 38.3, 38.4, 38.5, 38.6]),
  americas:       M([54, 57, 59, 62, 61, 64, 66, 69, 71]),
  apac:           M([28, 30, 31, 34, 33, 36, 38, 41, 43]),
  japan:          M([18, 17, 17, 16, 16, 15, 15, 14, 13]),
  inventoryWeeks: M([9.1, 8.8, 8.4, 8.0, 7.7, 7.2, 6.8, 6.3, 5.9]),     // weeks of supply (falling = tightening)
  returnsRate:    M([2.9, 2.8, 2.7, 2.6, 2.6, 2.5, 2.4, 2.4, 2.3]),
};

/* ── Recommended next steps (the screenshot's action list) ────────────── */
export const NEXT_STEPS: NextStep[] = [
  { id: 'ns1', title: 'Increase launch allocation to Americas', detail: 'Americas is +4.1% over plan with the strongest attach rate. Shift 6% of launch units from slower regions.', impact: '+$24M upside', tone: 'up' },
  { id: 'ns2', title: 'Accelerate inventory into Asia Pacific',  detail: 'APAC is growing +18.4% YoY but weeks-of-supply fell to 5.9. Pull forward the Q4 replenishment wave.', impact: 'protects $31M', tone: 'accent' },
  { id: 'ns3', title: 'Support Japan with targeted marketing',   detail: 'Japan sell-out is -6.2% to plan, concentrated in the mid-tier line. Fund a focused retail-media push before launch.', impact: 'recover $9M', tone: 'watch' },
];

/* ── Connected systems (Data sources page) ────────────────────────────── */
export const DATASETS: Dataset[] = [
  { id: 'ds-sellout', name: 'Sell-out & POS',     system: 'sellout', sourceLabel: 'Retail Link · POS feeds', records: 184320, freshness: 'Synced 12 min ago', status: 'live',    owner: 'Commercial Ops' },
  { id: 'ds-finance', name: 'Finance & revenue',  system: 'finance', sourceLabel: 'NetSuite ERP',            records: 52940,  freshness: 'Synced 38 min ago', status: 'live',    owner: 'FP&A' },
  { id: 'ds-supply',  name: 'Supply & inventory', system: 'supply',  sourceLabel: 'Manhattan WMS',           records: 76110,  freshness: 'Syncing now',       status: 'syncing', owner: 'Supply Chain' },
  { id: 'ds-plan',    name: 'Plan & targets',     system: 'finance', sourceLabel: 'Anaplan',                 records: 12480,  freshness: 'Synced 2 h ago',    status: 'live',    owner: 'FP&A' },
];

/* ── Records (rows for Data sources table; also reused as grounding) ───── */
function rec(
  id: string, dataset: string, system: DataRecord['system'], region: string,
  entity: string, metric: string, value: string, date: string,
  tags: string[], excerpt: string, fullText: string, confidence: DataRecord['confidence'],
): DataRecord {
  return { id, dataset, system, region, entity, metric, value, date, tags, excerpt, fullText, confidence };
}

export const RECORDS: DataRecord[] = [
  rec('MER-SO-04821', 'ds-sellout', 'sellout', 'Americas', 'Aurora Buds Pro', 'Sell-out units', '184,200 u', 'Sep 28, 2026', ['Launch', 'Top SKU', 'Above plan'],
    'Americas sell-out for Aurora Buds Pro reached 184.2K units in Q3, +21% YoY, led by owned-retail and marketplace.',
    'Aurora Buds Pro sell-out in the Americas reached 184,200 units for Q3 FY26, up 21% year over year. Owned-retail drove 38% of volume, marketplace 27%. Attach rate to the flagship line held at 0.41. Inventory position is healthy at 6.4 weeks of supply. Recommend protecting launch allocation given the attach strength.',
    'very-high'),
  rec('MER-SO-04822', 'ds-sellout', 'sellout', 'Asia Pacific', 'Aurora Buds Pro', 'Sell-out units', '96,400 u', 'Sep 27, 2026', ['Growth', 'Supply risk'],
    'APAC sell-out accelerated to 96.4K units, +18.4% YoY, but weeks-of-supply fell to 5.9 — replenishment lagging demand.',
    'Asia Pacific sell-out for Aurora Buds Pro reached 96,400 units in Q3, growing 18.4% year over year. Demand is outpacing the replenishment plan: weeks of supply dropped from 7.2 to 5.9 over the quarter. Without an accelerated Q4 wave, stockout risk rises into the launch window.',
    'high'),
  rec('MER-FN-22107', 'ds-finance', 'finance', 'Americas', 'Net revenue — AMER', 'Net revenue', '$612.0M', 'Sep 30, 2026', ['Above plan', 'Quarter close'],
    'Americas net revenue closed at $612.0M for Q3, +4.1% versus plan and +15.2% YoY.',
    'Americas net revenue for Q3 FY26 closed at $612.0M, 4.1% above the operating plan and 15.2% above prior year. Gross margin held at 41.8%, the strongest of any region, supported by favorable channel mix toward owned retail.',
    'very-high'),
  rec('MER-FN-22140', 'ds-finance', 'finance', 'Japan', 'Net revenue — JPN', 'Net revenue', '$142.0M', 'Sep 30, 2026', ['Below plan', 'Watch'],
    'Japan net revenue of $142.0M finished -6.2% to plan, the only region below target this quarter.',
    'Japan net revenue for Q3 FY26 was $142.0M, 6.2% below the operating plan and down 3.1% year over year. The shortfall concentrates in the mid-tier accessory line; flagship demand was stable. FX was a modest -0.8% headwind. A targeted retail-media push is proposed ahead of the Q4 launch.',
    'high'),
  rec('MER-SU-31588', 'ds-supply', 'supply', 'Asia Pacific', 'DC-Singapore', 'Weeks of supply', '5.9 wks', 'Sep 29, 2026', ['Supply risk', 'Replenish'],
    'Singapore DC weeks-of-supply fell to 5.9, below the 7.0 floor for the launch SKUs.',
    'The Singapore distribution center is carrying 5.9 weeks of supply for the launch SKU set, below the 7.0-week safety floor. Inbound lead time from the contract manufacturer is 4.5 weeks. Pulling the Q4 replenishment wave forward by two weeks restores cover before the launch.',
    'high'),
  rec('MER-SU-31602', 'ds-supply', 'supply', 'Americas', 'DC-Dallas', 'Weeks of supply', '6.4 wks', 'Sep 29, 2026', ['Healthy'],
    'Dallas DC holds 6.4 weeks of supply across the flagship line — within target.',
    'The Dallas distribution center holds 6.4 weeks of supply across the flagship line, within the 6.0–8.0 target band. No replenishment action required this cycle. Allocation headroom exists to support a launch-units shift toward the Americas.',
    'very-high'),
  rec('MER-FN-22155', 'ds-finance', 'finance', 'Europe', 'Net revenue — EMEA', 'Net revenue', '$438.0M', 'Sep 30, 2026', ['On plan'],
    'Europe net revenue of $438.0M landed -1.8% to plan, +6.4% YoY; promotional depth weighed on margin.',
    'Europe net revenue for Q3 FY26 was $438.0M, 1.8% below plan but up 6.4% year over year. Gross margin compressed to 38.2% on deeper promotional activity in the DACH market. Underlying unit demand was in line with plan.',
    'high'),
  rec('MER-SO-04890', 'ds-sellout', 'sellout', 'Europe', 'Halo Charge Pad', 'Sell-out units', '71,800 u', 'Sep 26, 2026', ['Promo', 'Margin watch'],
    'Halo Charge Pad sell-out of 71.8K units in EMEA was promo-driven; margin per unit down 280 bps.',
    'Halo Charge Pad sell-out in Europe reached 71,800 units, supported by a deeper-than-planned promotion in DACH. Volume hit target but margin per unit fell 280 basis points. Recommend tightening promo depth in Q4 to protect the margin line.',
    'medium'),
  rec('MER-FN-22168', 'ds-finance', 'finance', 'Asia Pacific', 'Net revenue — APAC', 'Net revenue', '$326.0M', 'Sep 30, 2026', ['Above plan', 'Growth'],
    'APAC net revenue of $326.0M closed +7.6% to plan and +18.4% YoY — fastest-growing region.',
    'Asia Pacific net revenue for Q3 FY26 closed at $326.0M, 7.6% above plan and 18.4% above prior year, the fastest-growing region. Growth is broad-based across India and Southeast Asia. The constraint is supply, not demand.',
    'very-high'),
  rec('MER-SU-31640', 'ds-supply', 'supply', 'Japan', 'DC-Osaka', 'Weeks of supply', '9.2 wks', 'Sep 29, 2026', ['Overstock'],
    'Osaka DC is carrying 9.2 weeks of supply on the mid-tier line as sell-out softens.',
    'The Osaka distribution center is carrying 9.2 weeks of supply on the mid-tier accessory line, above the 8.0-week ceiling, as sell-out softens. Demand-shaping through targeted marketing is preferred over markdown to avoid further margin erosion.',
    'medium'),
  rec('MER-SO-04915', 'ds-sellout', 'sellout', 'Americas', 'Pulse Watch 3', 'Sell-out units', '58,300 u', 'Sep 25, 2026', ['Launch', 'Attach'],
    'Pulse Watch 3 sell-out of 58.3K units in the Americas shows a 0.41 attach rate to the flagship.',
    'Pulse Watch 3 sell-out in the Americas reached 58,300 units with a 0.41 attach rate to the flagship line, the highest of any accessory. This is the core evidence for shifting incremental launch allocation toward the Americas.',
    'high'),
  rec('MER-FN-22190', 'ds-finance', 'finance', 'Other', 'Net revenue — RoW', 'Net revenue', '$102.0M', 'Sep 30, 2026', ['On plan'],
    'Rest-of-world net revenue of $102.0M finished +1.2% to plan and +9.0% YoY.',
    'Rest-of-world net revenue for Q3 FY26 was $102.0M, 1.2% above plan and 9.0% above prior year. The Middle East drove the upside. No action flagged.',
    'high'),
];

/* ── Segments (region / product groupings — reskin of cohorts) ─────────── */
export const SEGMENTS: Segment[] = [
  { id: 'seg-1', name: 'Launch accelerators',     description: 'SKUs and regions over plan with high flagship attach — the best home for incremental launch units.', accounts: 14, revenue: 384, share: 23.7, confidence: 95, trend: 'up',   suggestedAction: 'Shift 6% of launch allocation here', accent: 'up' },
  { id: 'seg-2', name: 'High-growth, supply-constrained', description: 'Regions growing double digits where weeks-of-supply has fallen below the safety floor.', accounts: 9,  revenue: 326, share: 20.1, confidence: 91, trend: 'up',   suggestedAction: 'Pull forward Q4 replenishment', accent: 'accent' },
  { id: 'seg-3', name: 'Margin-at-risk promotions', description: 'Lines hitting volume targets through promo depth that is eroding margin per unit.', accounts: 11, revenue: 218, share: 13.5, confidence: 88, trend: 'flat', suggestedAction: 'Tighten promo depth in Q4', accent: 'watch' },
  { id: 'seg-4', name: 'Below-plan, demand-soft',  description: 'Regions and SKUs under plan where the gap is demand, not supply — Japan mid-tier leads.', accounts: 7,  revenue: 142, share: 8.8,  confidence: 90, trend: 'down', suggestedAction: 'Fund targeted retail-media push', accent: 'down' },
  { id: 'seg-5', name: 'Steady core',              description: 'Mature regions tracking to plan with stable margin and healthy inventory cover.', accounts: 18, revenue: 540, share: 33.3, confidence: 93, trend: 'up',   suggestedAction: 'Maintain plan; no action', accent: 'neutral' },
];

/* ── Region detail (Americas drill-down) ──────────────────────────────── */
export const REGION_DETAIL = {
  id: 'amer',
  code: 'MER-AMER',
  name: 'Americas',
  lead: 'D. Okafor',
  summary: 'Americas is the strongest region this quarter: $612M sell-out, +15.2% YoY and +4.1% over plan, with the highest gross margin (41.8%) and a healthy 6.4 weeks of supply. The attach rate on accessories is the best in the network, making it the most efficient home for incremental launch units.',
  kpis: [
    { id: 'a-so', label: 'Q3 sell-out',  value: '$612M', delta: 15.2, sub: 'vs $531M LY', tone: 'up' as const },
    { id: 'a-pl', label: 'vs plan',      value: '+4.1%', delta: 4.1,  sub: '$24M above', tone: 'up' as const },
    { id: 'a-mg', label: 'Gross margin', value: '41.8%', delta: 1.1,  sub: '+110 bps YoY', tone: 'up' as const },
    { id: 'a-ws', label: 'Weeks of supply', value: '6.4', delta: 0, sub: 'within target', tone: 'neutral' as const },
  ],
  timeline: [
    { date: 'Jul 2026', sellout: 198, note: 'Quarter opened +12% YoY; owned retail led.' },
    { date: 'Aug 2026', sellout: 206, note: 'Marketplace promotion lifted attach to 0.39.' },
    { date: 'Sep 2026', sellout: 208, note: 'Pulse Watch 3 launch pushed attach to 0.41; quarter closed +4.1% to plan.' },
  ],
  channels: [
    { channel: 'Owned retail', value: 38, color: C_VIOLET },
    { channel: 'E-commerce',   value: 31, color: C_VIOLET_400 },
    { channel: 'Marketplace',  value: 22, color: C_LILAC },
    { channel: 'Distribution', value: 9,  color: C_GREY },
  ],
  topSkus: [
    { sku: 'Aurora Buds Pro', units: '184.2K', delta: 21.0 },
    { sku: 'Pulse Watch 3',   units: '58.3K',  delta: 34.0 },
    { sku: 'Halo Charge Pad', units: '49.1K',  delta: 8.0 },
    { sku: 'Aurora Buds',     units: '41.7K',  delta: -4.0 },
  ],
};

/* ── Signal extraction (raw report → structured signals) ──────────────── */
export const RAW_REPORT = `Q3 wrap, Americas. Net revenue came in at $612M, about 4% ahead of plan and up 15% on last year. Owned retail and marketplace did the heavy lifting. Aurora Buds Pro had a standout quarter, 184K units, with Pulse Watch 3 attach climbing to 0.41 after the September launch. Margin held at roughly 42%, best in the network. Dallas DC is sitting around 6.4 weeks of supply, comfortable. The main opportunity is that we are leaving launch units on the table in slower regions that would convert better here.`;

export const EXTRACTED_SIGNALS = {
  region: 'Americas',
  metrics: [
    { label: 'Net revenue', value: '$612M', tone: 'up' as const },
    { label: 'vs plan', value: '+4.1%', tone: 'up' as const },
    { label: 'YoY growth', value: '+15.2%', tone: 'up' as const },
    { label: 'Gross margin', value: '41.8%', tone: 'up' as const },
  ],
  drivers: ['Owned retail', 'Marketplace', 'Pulse Watch 3 launch'],
  topSku: 'Aurora Buds Pro — 184.2K units',
  attachRate: '0.41 (flagship attach)',
  supplyPosition: 'Dallas DC 6.4 weeks — within target',
  opportunity: 'Reallocate launch units from slower regions to Americas',
  riskFlags: ['None material this quarter'],
  suggestedSegment: 'Launch accelerators',
  confidence: 'Very high',
  confidenceScore: 96,
};

/* ── Audit trail (query provenance) ───────────────────────────────────── */
export const AUDIT_ENTRIES: AuditEntry[] = [
  {
    id: 'audit-001',
    query: 'Which regions are driving Q3 performance and where are we below plan?',
    sources: 28, systemsUsed: ['sellout', 'finance', 'supply'], confidence: 'high',
    generatedAt: 'Oct 2, 2026 — 9:14 AM',
    action: 'Shared to leadership review deck',
    sourceRows: [
      { recordId: 'MER-FN-22107', system: 'finance', region: 'Americas', date: 'Sep 30, 2026', excerpt: 'Americas net revenue closed at $612.0M, +4.1% vs plan and +15.2% YoY.', signals: ['above plan', 'YoY growth'] },
      { recordId: 'MER-FN-22168', system: 'finance', region: 'Asia Pacific', date: 'Sep 30, 2026', excerpt: 'APAC net revenue of $326.0M closed +7.6% to plan and +18.4% YoY.', signals: ['fastest growth'] },
      { recordId: 'MER-FN-22140', system: 'finance', region: 'Japan', date: 'Sep 30, 2026', excerpt: 'Japan net revenue of $142.0M finished -6.2% to plan.', signals: ['below plan', 'watch'] },
    ],
  },
  {
    id: 'audit-002',
    query: 'Which SKUs are at risk of stockout before the holiday launch?',
    sources: 16, systemsUsed: ['supply', 'sellout'], confidence: 'high',
    generatedAt: 'Oct 2, 2026 — 10:02 AM',
    action: 'Exported to supply-chain queue',
    sourceRows: [
      { recordId: 'MER-SU-31588', system: 'supply', region: 'Asia Pacific', date: 'Sep 29, 2026', excerpt: 'Singapore DC weeks-of-supply fell to 5.9, below the 7.0 floor.', signals: ['supply risk', 'replenish'] },
      { recordId: 'MER-SO-04822', system: 'sellout', region: 'Asia Pacific', date: 'Sep 27, 2026', excerpt: 'APAC sell-out accelerated to 96.4K units, +18.4% YoY.', signals: ['demand > supply'] },
    ],
  },
  {
    id: 'audit-003',
    query: 'Compare Europe and Asia Pacific margin performance.',
    sources: 21, systemsUsed: ['finance', 'sellout'], confidence: 'medium',
    generatedAt: 'Oct 1, 2026 — 2:47 PM',
    action: 'Reviewed in FP&A sync',
    sourceRows: [
      { recordId: 'MER-FN-22155', system: 'finance', region: 'Europe', date: 'Sep 30, 2026', excerpt: 'Europe margin compressed to 38.2% on deeper promotional activity in DACH.', signals: ['margin compression', 'promo'] },
      { recordId: 'MER-FN-22168', system: 'finance', region: 'Asia Pacific', date: 'Sep 30, 2026', excerpt: 'APAC closed +7.6% to plan; constraint is supply, not demand.', signals: ['above plan'] },
    ],
  },
  {
    id: 'audit-004',
    query: 'Summarize the Americas Q3 regional report into structured signals.',
    sources: 1, systemsUsed: ['sellout', 'finance', 'supply'], confidence: 'very-high',
    generatedAt: 'Oct 1, 2026 — 11:30 AM',
    action: 'Saved to region record',
    sourceRows: [
      { recordId: 'MER-FN-22107', system: 'finance', region: 'Americas', date: 'Sep 30, 2026', excerpt: 'Americas net revenue $612.0M, +4.1% vs plan, margin 41.8% — strongest region.', signals: ['above plan', 'margin leader'] },
    ],
  },
];
