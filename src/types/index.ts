export type Trend = 'up' | 'down' | 'flat';
export type Tone = 'up' | 'down' | 'watch' | 'accent' | 'neutral';
export type ConfidenceLevel = 'low' | 'medium' | 'high' | 'very-high';
export type DataSystem = 'sellout' | 'finance' | 'supply';

export type PageId =
  | 'overview'
  | 'ask-netter'
  | 'data-sources'
  | 'signal-extraction'
  | 'segments'
  | 'trends'
  | 'region-detail'
  | 'audit-trail';

export interface Region {
  id: string;
  code: string;          // e.g. MER-AMER
  name: string;
  sellout: number;       // $M, Q3
  yoy: number;           // % YoY growth (signed)
  planVar: number;       // % vs plan (signed)
  margin: number;        // gross margin %
  trend: Trend;
  color: string;         // chart color
  lead: string;          // regional lead name
}

export interface Kpi {
  id: string;
  label: string;
  value: string;         // formatted ("$1.62B")
  delta?: number;        // signed % for DeltaBadge
  sub?: string;          // supporting line
  tone?: Tone;
}

export interface NextStep {
  id: string;
  title: string;
  detail: string;
  impact: string;        // e.g. "+$24M upside"
  tone: Tone;
}

export interface Dataset {
  id: string;
  name: string;
  system: DataSystem;
  sourceLabel: string;   // "POS / Retail Link", "NetSuite ERP", "WMS"
  records: number;
  freshness: string;     // "Synced 12 min ago"
  status: 'live' | 'syncing' | 'stale';
  owner: string;
}

export interface DataRecord {
  id: string;            // MER-SO-04821
  dataset: string;       // dataset id
  system: DataSystem;
  region: string;
  entity: string;        // SKU / account / GL line
  metric: string;        // "Sell-out units", "Net revenue"…
  value: string;         // formatted value
  date: string;
  tags: string[];
  excerpt: string;
  fullText: string;
  confidence: ConfidenceLevel;
}

export interface Segment {
  id: string;
  name: string;
  description: string;
  accounts: number;
  revenue: number;       // $M
  share: number;         // % of total
  confidence: number;    // 0-100
  trend: Trend;
  suggestedAction: string;
  accent: Tone;
}

export interface SourceRow {
  recordId: string;
  system: DataSystem;
  region: string;
  date: string;
  excerpt: string;
  signals: string[];
}

export interface AuditEntry {
  id: string;
  query: string;
  sources: number;       // # rows grounded
  systemsUsed: DataSystem[];
  confidence: ConfidenceLevel;
  generatedAt: string;
  action: string;
  sourceRows: SourceRow[];
}

export interface SeriesPoint {
  month: string;
  value: number;
}
