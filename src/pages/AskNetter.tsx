import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sparkles, CheckCircle, Loader2, ArrowUp, BookOpen, ArrowRight, X,
  Lightbulb, AlertCircle, Database,
} from 'lucide-react';
import type { PageId, ConfidenceLevel, DataSystem } from '../types';
import { SourceChip, ConfidenceBadge } from '../components/ui/Badge';
import { NetterMark } from '../components/NetterLogo';
import AnalyticsDashboard, { type DashboardSpec } from '../components/AnalyticsDashboard';
import {
  SELLOUT_BY_REGION, GROWTH_BY_REGION, MARGIN_BY_REGION, NEXT_STEPS, RECORDS,
} from '../data';

interface AskNetterProps {
  navigate: (page: PageId, regionId?: string) => void;
  consumePendingQuery?: () => string;
}

interface Source {
  recordId: string;
  system: DataSystem;
  region: string;
  date: string;
  entity: string;
  excerpt: string;
  fullText: string;
  signals: string[];
}

interface Script {
  loadingSteps: string[];
  response: string;
  systems: DataSystem[];
  confidence: ConfidenceLevel;
  dashboard?: DashboardSpec;
  sources: Source[];
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  displayedText?: string;
  phase?: 'loading' | 'streaming' | 'done';
  loadingStep?: number;
  loadingSteps?: string[];
  systems?: DataSystem[];
  confidence?: ConfidenceLevel;
  dashboard?: DashboardSpec;
  sources?: Source[];
  generic?: boolean;
}

/* Build a source from a known record id */
const src = (recordId: string, signals: string[]): Source => {
  const r = RECORDS.find(x => x.id === recordId)!;
  return { recordId, system: r.system, region: r.region, date: r.date, entity: r.entity, excerpt: r.excerpt, fullText: r.fullText, signals };
};

const SCRIPTS: Record<string, Script> = {
  q3performance: {
    loadingSteps: [
      'Reading sell-out, finance and supply systems…',
      'Comparing Q3 actuals to plan by region…',
      'Grounding the answer in source records…',
    ],
    response: `Q3 sell-out is up 12.8% year over year, led by the Americas and Asia Pacific. Europe is growing steadily and stays close to plan.

Japan is the one region below plan, at -6.2% to target, driven by softer mid-tier sell-out rather than a demand collapse in the flagship line.

What's working:
• Americas: $612M sell-out, +15.2% YoY and +4.1% over plan, with the strongest margin and attach rate
• Asia Pacific: fastest-growing region at +18.4% YoY, but weeks-of-supply has fallen to 5.9
• Europe: +6.4% YoY, on plan, though deeper promotions are compressing margin

What to adjust before the launch:
• Shift launch allocation toward the Americas, where attach and margin are highest
• Pull the Q4 replenishment wave forward in Asia Pacific to protect growth from a stockout
• Fund a targeted retail-media push in Japan rather than discounting the mid-tier line

Confidence:
High — grounded in 28 records across sell-out, finance and supply.`,
    systems: ['sellout', 'finance', 'supply'],
    confidence: 'high',
    dashboard: {
      kpis: [
        { id: 'k1', label: 'Q3 sell-out', value: '$1.62B', delta: 12.8, sub: 'vs $1.44B last year', tone: 'up' },
        { id: 'k2', label: 'YoY growth', value: '+12.8%', sub: 'all-region blended', tone: 'up' },
        { id: 'k3', label: 'Best region', value: 'Americas', delta: 4.1, sub: 'over plan', tone: 'up' },
        { id: 'k4', label: 'Region to watch', value: 'Japan', delta: -6.2, sub: 'to plan', tone: 'down' },
      ],
      barTitle: 'Q3 sell-out by region',
      barSubtitle: 'Net sell-out, USD millions',
      barData: SELLOUT_BY_REGION,
      barUnit: '$M',
      growthTitle: 'Growth by region',
      growthSubtitle: 'YoY %',
      growthData: GROWTH_BY_REGION,
      steps: NEXT_STEPS,
    },
    sources: [
      src('MER-FN-22107', ['above plan', 'YoY growth', 'margin leader']),
      src('MER-FN-22168', ['fastest growth', 'above plan']),
      src('MER-FN-22140', ['below plan', 'watch']),
      src('MER-SU-31588', ['supply risk', 'replenish']),
    ],
  },

  belowPlan: {
    loadingSteps: [
      'Pulling plan-variance by region…',
      'Decomposing the gap to plan…',
      'Grounding the answer in finance records…',
    ],
    response: `One region is below plan this quarter: Japan, at -6.2% to target ($142M vs a $151M plan).

The gap is concentrated, not broad:
• The shortfall sits almost entirely in the mid-tier accessory line
• Flagship sell-out in Japan was stable and close to plan
• FX was a modest -0.8% headwind, not the main driver
• Osaka DC is carrying 9.2 weeks of supply on the soft line — an overstock signal

Europe finished -1.8% to plan but is up +6.4% YoY; that miss is margin-led promotion, not a volume problem. Every other region landed on or above plan.

Recommendation:
Treat Japan as a demand-shaping problem, not a discount problem. A targeted retail-media push on the mid-tier line protects margin better than a markdown, and avoids deepening the Osaka overstock.

Confidence:
High — grounded in 14 finance and supply records.`,
    systems: ['finance', 'supply'],
    confidence: 'high',
    dashboard: {
      kpis: [
        { id: 'p1', label: 'Regions below plan', value: '1 of 5', sub: 'Japan only', tone: 'down' },
        { id: 'p2', label: 'Japan vs plan', value: '-6.2%', delta: -6.2, sub: '$9M shortfall', tone: 'down' },
        { id: 'p3', label: 'Company vs plan', value: '+1.4%', delta: 1.4, sub: '$22M above', tone: 'up' },
        { id: 'p4', label: 'Japan weeks supply', value: '9.2', sub: 'above 8.0 ceiling', tone: 'watch' },
      ],
      barTitle: 'Sell-out by region',
      barSubtitle: 'Net sell-out, USD millions',
      barData: SELLOUT_BY_REGION,
      barUnit: '$M',
      growthTitle: 'Variance to plan',
      growthSubtitle: '% vs operating plan',
      growthData: [
        { region: 'Americas', value: 4.1 },
        { region: 'Asia Pacific', value: 7.6 },
        { region: 'Europe', value: -1.8 },
        { region: 'Japan', value: -6.2 },
        { region: 'Other', value: 1.2 },
      ],
      steps: [
        NEXT_STEPS[2],
        { id: 'bp1', title: 'Hold promo depth in Europe', detail: 'Europe hit volume but margin compressed 280 bps on DACH promotions. Tighten depth in Q4.', impact: 'protects margin', tone: 'watch' },
        { id: 'bp2', title: 'Avoid Japan markdown', detail: 'Osaka is already at 9.2 weeks. Shape demand with marketing instead of discounting into overstock.', impact: 'protects $9M', tone: 'down' },
      ],
    },
    sources: [
      src('MER-FN-22140', ['below plan', 'mid-tier gap']),
      src('MER-SU-31640', ['overstock', 'demand-shaping']),
      src('MER-FN-22155', ['margin compression', 'on volume']),
    ],
  },

  stockout: {
    loadingSteps: [
      'Reading WMS weeks-of-supply by DC…',
      'Cross-referencing sell-out velocity…',
      'Grounding the answer in supply records…',
    ],
    response: `Two SKUs are at meaningful stockout risk before the launch, both in Asia Pacific.

• Aurora Buds Pro — Singapore DC is at 5.9 weeks of supply, below the 7.0-week floor, while APAC sell-out is accelerating +18.4% YoY. Inbound lead time is 4.5 weeks, so the buffer is thin.
• Pulse Watch 3 — APAC allocation is tracking demand closely; one more strong week pushes it under floor.

The Americas and Europe are comfortable (6.4 and 6.8 weeks). Japan is the opposite problem: 9.2 weeks on the soft mid-tier line.

Recommendation:
Pull the Q4 replenishment wave forward by two weeks for the Singapore DC, and rebalance a small share of Japan's overstock toward APAC where it will actually sell.

Confidence:
High — grounded in 16 supply and sell-out records.`,
    systems: ['supply', 'sellout'],
    confidence: 'high',
    dashboard: {
      kpis: [
        { id: 's1', label: 'SKUs at risk', value: '2', sub: 'both Asia Pacific', tone: 'watch' },
        { id: 's2', label: 'APAC weeks supply', value: '5.9', delta: -18.1, sub: 'below 7.0 floor', tone: 'down' },
        { id: 's3', label: 'APAC sell-out', value: '+18.4%', delta: 18.4, sub: 'YoY, accelerating', tone: 'up' },
        { id: 's4', label: 'Inbound lead time', value: '4.5 wk', sub: 'from CM', tone: 'neutral' },
      ],
      barTitle: 'Weeks of supply by DC',
      barSubtitle: 'Launch SKU set, weeks (7.0 = floor)',
      barData: [
        { region: 'Singapore', value: 5.9, color: '#E5495D' },
        { region: 'Dallas', value: 6.4, color: '#6D5EE6' },
        { region: 'Frankfurt', value: 6.8, color: '#9384EC' },
        { region: 'São Paulo', value: 7.4, color: '#B9AEF2' },
        { region: 'Osaka', value: 9.2, color: '#E08600' },
      ],
      barUnit: ' wk',
      growthTitle: 'Sell-out velocity',
      growthSubtitle: 'YoY %',
      growthData: GROWTH_BY_REGION,
      steps: [
        NEXT_STEPS[1],
        { id: 'so1', title: 'Rebalance Japan overstock to APAC', detail: 'Move a small share of Osaka’s 9.2 weeks toward Singapore, where it converts.', impact: 'frees $7M stock', tone: 'accent' },
        { id: 'so2', title: 'Flag Pulse Watch 3 for watch', detail: 'APAC allocation is one strong week from floor. Add to the daily replenishment watch.', impact: 'avoids miss', tone: 'watch' },
      ],
    },
    sources: [
      src('MER-SU-31588', ['below floor', 'replenish']),
      src('MER-SO-04822', ['demand > supply']),
      src('MER-SU-31640', ['overstock', 'rebalance']),
    ],
  },

  margin: {
    loadingSteps: [
      'Reading gross-margin by region…',
      'Comparing Europe and Asia Pacific…',
      'Grounding the answer in finance records…',
    ],
    response: `Asia Pacific carries a slightly lower headline margin than Europe, but the trend runs the other way.

• Europe: 38.2% gross margin, down ~120 bps this quarter on deeper DACH promotions. Volume hit target; the give-up was on price.
• Asia Pacific: 36.9% gross margin, up ~60 bps, with margin improving as mix shifts toward owned channels.

So Europe is the higher-margin region today but trending down, while Asia Pacific is lower but trending up and growing far faster (+18.4% vs +6.4% YoY). On a contribution basis, Asia Pacific is the better place to add units.

Recommendation:
Protect Europe's margin by tightening promo depth in Q4, and keep feeding Asia Pacific's growth, where each incremental unit is now accretive.

Confidence:
Medium — grounded in 21 finance and sell-out records; channel-mix attribution is modeled.`,
    systems: ['finance', 'sellout'],
    confidence: 'medium',
    dashboard: {
      kpis: [
        { id: 'm1', label: 'Europe margin', value: '38.2%', delta: -1.2, sub: 'promo-led decline', tone: 'down' },
        { id: 'm2', label: 'APAC margin', value: '36.9%', delta: 0.6, sub: 'improving on mix', tone: 'up' },
        { id: 'm3', label: 'Europe YoY', value: '+6.4%', delta: 6.4, sub: 'on plan', tone: 'up' },
        { id: 'm4', label: 'APAC YoY', value: '+18.4%', delta: 18.4, sub: 'fastest region', tone: 'up' },
      ],
      barTitle: 'Gross margin by region',
      barSubtitle: 'Q3 %, all regions',
      barData: MARGIN_BY_REGION,
      barUnit: '%',
      growthTitle: 'Growth by region',
      growthSubtitle: 'YoY %',
      growthData: GROWTH_BY_REGION,
      steps: [
        { id: 'mg1', title: 'Tighten Europe promo depth', detail: 'Recover the ~120 bps given up in DACH without losing the volume already won.', impact: 'protects margin', tone: 'watch' },
        { id: 'mg2', title: 'Keep feeding Asia Pacific', detail: 'Margin is now accretive on incremental units as mix shifts to owned channels.', impact: '+$31M contribution', tone: 'up' },
        NEXT_STEPS[1],
      ],
    },
    sources: [
      src('MER-FN-22155', ['margin compression', 'promo']),
      src('MER-FN-22168', ['above plan', 'mix improving']),
      src('MER-SO-04890', ['promo-driven', 'margin watch']),
    ],
  },
};

const GENERIC_RESPONSE = `I searched the connected sell-out, finance and supply systems but couldn't match that to a specific Q3 pattern.

Try one of these instead:
• "Which regions are driving Q3 performance, and where are we below plan?"
• "Which SKUs are at risk of stockout before the holiday launch?"
• "Compare Europe and Asia Pacific margin performance"

Or pick one of the suggested questions on the left.`;

const SUGGESTED_PROMPTS = [
  'Which regions are driving Q3 performance, and where are we below plan?',
  'Where are we below plan this quarter, and why?',
  'Which SKUs are at risk of stockout before the holiday launch?',
  'Compare Europe and Asia Pacific margin performance',
];

function matchScript(text: string): Script | null {
  const t = text.toLowerCase();
  if (t.includes('stockout') || t.includes('stock out') || (t.includes('supply') && t.includes('risk')) || t.includes('inventory risk')) return SCRIPTS.stockout;
  if (t.includes('margin') && (t.includes('europe') || t.includes('apac') || t.includes('asia') || t.includes('compare'))) return SCRIPTS.margin;
  // Broad "which regions are driving Q3 performance" wins even when it also mentions "below plan"
  if (t.includes('driving') || (t.includes('performance') && (t.includes('q3') || t.includes('region')))) return SCRIPTS.q3performance;
  if (t.includes('below plan') || (t.includes('plan') && t.includes('why')) || t.includes('behind plan') || t.includes('miss')) return SCRIPTS.belowPlan;
  if (t.includes('q3') || t.includes('performance') || t.includes('region')) return SCRIPTS.q3performance;
  return null;
}

function formatResponse(text: string) {
  return text.split('\n').map((line, i) => {
    if (line.startsWith('•')) {
      return (
        <li key={i} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed" style={{ color: 'var(--secondary)' }}>
          <span className="mt-[9px] w-1 h-1 rounded-full flex-shrink-0" style={{ backgroundColor: 'var(--accent)' }} />
          <span>{line.slice(1).trim()}</span>
        </li>
      );
    }
    if (line.trim() === '') return <div key={i} className="h-3" />;
    if (/^(What's working:|What to adjust.*:|Recommendation:|Confidence:|Key findings:|Recommended:)/.test(line)) {
      return <div key={i} className="text-[13px] font-semibold mt-1.5" style={{ color: 'var(--text)' }}>{line}</div>;
    }
    const conf = line.match(/^(Very high|High|Medium|Low)\s*—/);
    if (conf) {
      return (
        <p key={i} className="text-[13px] leading-relaxed flex items-start gap-2" style={{ color: 'var(--tertiary)' }}>
          <span className="flex-1">{line}</span>
        </p>
      );
    }
    return <p key={i} className="text-[13.5px] leading-relaxed" style={{ color: 'var(--secondary)' }}>{line}</p>;
  });
}

function SourceRowItem({ source, index, onOpen }: { source: Source; index: number; onOpen: (s: Source) => void }) {
  const dot = source.system === 'sellout' ? 'var(--accent)' : source.system === 'finance' ? 'var(--up)' : 'var(--watch)';
  return (
    <button
      className="w-full text-left rounded-[10px] overflow-hidden source-card-enter group transition-all duration-200"
      style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--border)', animationDelay: `${index * 70}ms` }}
      onClick={() => onOpen(source)}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent-soft-border)'; e.currentTarget.style.boxShadow = '0 4px 12px -4px rgba(23,21,31,0.06)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
    >
      <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-[7px] h-[7px] rounded-full flex-shrink-0" style={{ backgroundColor: dot }} />
          <span className="text-[11.5px] font-mono font-medium flex-shrink-0" style={{ color: 'var(--accent-strong)' }}>{source.recordId}</span>
          <span style={{ color: 'var(--quaternary)' }}>·</span>
          <span className="text-[11.5px] flex-shrink-0" style={{ color: 'var(--tertiary)' }}>{source.region}</span>
          <span style={{ color: 'var(--quaternary)' }} className="hidden sm:inline">·</span>
          <span className="text-[11.5px] truncate hidden sm:inline" style={{ color: 'var(--tertiary)' }}>{source.entity}</span>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className="text-[10.5px] opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: 'var(--accent-strong)' }}>View record</span>
          <ArrowRight size={11} strokeWidth={1.75} style={{ color: 'var(--tertiary)' }} className="transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </button>
  );
}

function HighlightedText({ fullText, excerpt }: { fullText: string; excerpt: string }) {
  const idx = fullText.indexOf(excerpt);
  if (idx === -1) return <p className="text-[13px] leading-[1.7]" style={{ color: 'var(--secondary)' }}>{fullText}</p>;
  return (
    <p className="text-[13px] leading-[1.7]" style={{ color: 'var(--secondary)' }}>
      {fullText.slice(0, idx)}
      <mark className="px-0.5 rounded-[2px]" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--text)', fontWeight: 500, boxShadow: 'inset 0 -2px 0 var(--accent-soft-border)' }}>{excerpt}</mark>
      {fullText.slice(idx + excerpt.length)}
    </p>
  );
}

function SourcePanel({ source, index, total, onClose, navigate }: { source: Source; index: number; total: number; onClose: () => void; navigate: (p: PageId, r?: string) => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const sysLabel = source.system === 'sellout' ? 'Sell-out & POS' : source.system === 'finance' ? 'Finance & revenue' : 'Supply & inventory';
  return (
    <>
      <div className="fixed inset-0 z-30 animate-fade-in" style={{ backgroundColor: 'rgba(23,21,31,0.20)', backdropFilter: 'blur(2px)' }} onClick={onClose} />
      <div className="fixed right-0 top-14 bottom-0 w-[440px] z-40 flex flex-col animate-slide-up" style={{ backgroundColor: 'var(--panel)', borderLeft: '1px solid var(--border)', boxShadow: '-16px 0 40px -12px rgba(23,21,31,0.14)' }}>
        <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="flex items-center gap-2">
            <Database size={13} strokeWidth={1.75} style={{ color: 'var(--tertiary)' }} />
            <span className="text-[12px] font-medium" style={{ color: 'var(--text)' }}>Source {index + 1} <span style={{ color: 'var(--tertiary)' }}>of {total}</span></span>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors" style={{ color: 'var(--tertiary)' }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--surface)'; }} onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}>
            <X size={14} strokeWidth={1.75} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-5">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[14px] font-mono font-medium" style={{ color: 'var(--text)' }}>{source.recordId}</span>
            <SourceChip system={source.system} />
          </div>
          <div className="text-[12px] mb-1" style={{ color: 'var(--secondary)' }}>{source.entity}</div>
          <div className="flex items-center gap-2 text-[11.5px] mb-5" style={{ color: 'var(--tertiary)' }}>
            <span>{source.region}</span><span style={{ color: 'var(--quaternary)' }}>·</span>
            <span>{source.date}</span><span style={{ color: 'var(--quaternary)' }}>·</span>
            <span>{sysLabel}</span>
          </div>
          <div className="rounded-[10px] p-3.5 mb-5" style={{ backgroundColor: 'var(--accent-soft)', border: '1px solid var(--accent-soft-border)' }}>
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles size={11} strokeWidth={1.75} style={{ color: 'var(--accent)' }} />
              <span className="mono-label" style={{ color: 'var(--accent-strong)' }}>Netter grounded the answer here</span>
            </div>
            <p className="text-[12.5px] italic leading-relaxed" style={{ color: 'var(--secondary)' }}>"{source.excerpt}"</p>
          </div>
          <div className="mb-5">
            <div className="mono-label mb-3">Full record</div>
            <HighlightedText fullText={source.fullText} excerpt={source.excerpt} />
          </div>
          <div className="mb-5">
            <div className="mono-label mb-2.5">Extracted signals</div>
            <div className="flex flex-wrap gap-1.5">
              {source.signals.map(s => (
                <span key={s} className="px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ backgroundColor: 'var(--accent-soft)', border: '1px solid var(--accent-soft-border)', color: 'var(--accent-strong)' }}>{s}</span>
              ))}
            </div>
          </div>
          <div className="rounded-[8px] px-3 py-2.5 flex items-start gap-2" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border-subtle)' }}>
            <AlertCircle size={11} strokeWidth={1.75} className="flex-shrink-0 mt-0.5" style={{ color: 'var(--tertiary)' }} />
            <span className="text-[11px] italic leading-relaxed" style={{ color: 'var(--tertiary)' }}>Source-backed grounding — synthetic demo data, figures are illustrative.</span>
          </div>
        </div>
        <div className="px-5 py-3.5" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <button onClick={() => { onClose(); navigate('data-sources'); }} className="btn-primary w-full py-2.5 rounded-[10px] text-[12.5px] flex items-center justify-center gap-1.5">
            Open in data sources<ArrowRight size={12} strokeWidth={2} />
          </button>
        </div>
      </div>
    </>
  );
}

export default function AskNetter({ navigate, consumePendingQuery }: AskNetterProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [openSource, setOpenSource] = useState<{ source: Source; index: number; total: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const streamRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  useEffect(() => () => {
    if (streamRef.current) clearInterval(streamRef.current);
    if (stepRef.current) clearTimeout(stepRef.current);
  }, []);

  useEffect(() => {
    const q = consumePendingQuery?.()?.trim();
    if (q) setTimeout(() => sendMessage(q), 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const adjustTextarea = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 160) + 'px';
  }, []);
  useEffect(() => { adjustTextarea(); }, [input, adjustTextarea]);

  const updateMessage = (id: string, updater: (m: Message) => Message) => {
    setMessages(prev => prev.map(m => m.id === id ? updater(m) : m));
  };

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isProcessing) return;
    setInput('');
    setIsProcessing(true);

    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const assistantId = `a-${Date.now() + 1}`;
    const script = matchScript(trimmed);
    const effective: Script = script ?? {
      loadingSteps: ['Searching connected systems…', 'Looking for a matching pattern…'],
      response: GENERIC_RESPONSE, systems: ['sellout', 'finance', 'supply'], confidence: 'low', sources: [],
    };

    const assistantMsg: Message = {
      id: assistantId, role: 'assistant', text: effective.response, displayedText: '',
      phase: 'loading', loadingStep: 0, loadingSteps: effective.loadingSteps,
      systems: effective.systems, confidence: effective.confidence,
      dashboard: effective.dashboard, sources: effective.sources, generic: !script,
    };
    setMessages(prev => [...prev, userMsg, assistantMsg]);
    runFakeAI(assistantId, effective);
  };

  const runFakeAI = (assistantId: string, script: Script) => {
    const STEP_DURATIONS = [1500, 1900, 1600, 1500];
    let step = 0;
    const advance = () => {
      step++;
      if (step < script.loadingSteps.length) {
        updateMessage(assistantId, m => ({ ...m, loadingStep: step }));
        stepRef.current = setTimeout(advance, STEP_DURATIONS[step] ?? 1600);
      } else {
        updateMessage(assistantId, m => ({ ...m, phase: 'streaming', loadingStep: script.loadingSteps.length }));
        const full = script.response;
        let i = 0;
        streamRef.current = setInterval(() => {
          i = Math.min(i + 6, full.length);
          updateMessage(assistantId, m => ({ ...m, displayedText: full.slice(0, i) }));
          if (i >= full.length) {
            if (streamRef.current) clearInterval(streamRef.current);
            updateMessage(assistantId, m => ({ ...m, phase: 'done' }));
            setIsProcessing(false);
          }
        }, 16);
      }
    };
    stepRef.current = setTimeout(advance, STEP_DURATIONS[0]);
  };

  const handleSubmit = (e?: React.FormEvent) => { e?.preventDefault(); sendMessage(input); };
  const handleKey = (e: React.KeyboardEvent) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); } };

  const isEmpty = messages.length === 0;

  return (
    <div className="flex h-full" style={{ backgroundColor: 'var(--bg)' }}>
      {openSource && (
        <SourcePanel source={openSource.source} index={openSource.index} total={openSource.total} onClose={() => setOpenSource(null)} navigate={navigate} />
      )}

      {/* Suggested prompts rail */}
      <aside className="w-56 flex-shrink-0 flex-col px-4 py-5 hidden lg:flex" style={{ borderRight: '1px solid var(--border)' }}>
        <div className="flex items-center gap-1.5 mb-3 px-2">
          <Lightbulb size={12} strokeWidth={1.75} style={{ color: 'var(--tertiary)' }} />
          <span className="mono-label">Try asking</span>
        </div>
        <div className="space-y-1">
          {SUGGESTED_PROMPTS.map(p => (
            <button key={p} onClick={() => sendMessage(p)} disabled={isProcessing}
              className="w-full text-left px-2.5 py-2 rounded-[8px] text-[12px] leading-snug transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ color: 'var(--secondary)' }}
              onMouseEnter={(e) => { if (!isProcessing) { e.currentTarget.style.backgroundColor = 'var(--surface)'; e.currentTarget.style.color = 'var(--text)'; } }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--secondary)'; }}>
              {p}
            </button>
          ))}
        </div>
        {messages.length > 0 && (
          <div className="mt-6 pt-5" style={{ borderTop: '1px solid var(--border-subtle)' }}>
            <div className="mono-label px-2 mb-3">This conversation</div>
            <div className="space-y-1">
              {messages.filter(m => m.role === 'user').map(m => (
                <div key={m.id} className="px-2.5 py-1.5 rounded-[7px] text-[11.5px] truncate" style={{ color: 'var(--secondary)', backgroundColor: 'var(--surface)' }} title={m.text}>{m.text}</div>
              ))}
            </div>
            <button onClick={() => setMessages([])} disabled={isProcessing} className="mt-3 w-full text-left px-2.5 py-1.5 rounded-[7px] text-[11.5px] transition-colors disabled:opacity-40" style={{ color: 'var(--tertiary)' }}
              onMouseEnter={(e) => { if (!isProcessing) e.currentTarget.style.color = 'var(--text)'; }} onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--tertiary)'; }}>
              + New conversation
            </button>
          </div>
        )}
      </aside>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin min-h-0">
          {isEmpty ? (
            <div className="h-full flex flex-col items-center justify-center px-6 animate-fade-in">
              <NetterMark size={52} />
              <h2 className="text-[22px] font-semibold mt-5 mb-2" style={{ color: 'var(--text)', letterSpacing: '-0.025em' }}>Ask Netter about your business</h2>
              <p className="text-[13.5px] max-w-md text-center leading-relaxed text-balance mb-8" style={{ color: 'var(--tertiary)' }}>
                Ask in plain language. Netter answers from your sell-out, finance and supply systems, shows the sources, and generates the analytics inline.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-2xl w-full">
                {SUGGESTED_PROMPTS.map(p => (
                  <button key={p} onClick={() => sendMessage(p)} className="text-left px-4 py-3 rounded-[12px] text-[12.5px] leading-snug transition-all duration-200 group"
                    style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--border)', color: 'var(--secondary)' }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--border-med)'; e.currentTarget.style.boxShadow = '0 6px 16px -6px rgba(23,21,31,0.08)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                    <span className="flex items-start gap-2">
                      <Sparkles size={11} strokeWidth={1.75} className="flex-shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
                      <span className="flex-1">{p}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto px-7 py-8 space-y-6 pb-32">
              {messages.map(msg => (
                msg.role === 'user' ? (
                  <div key={msg.id} className="flex justify-end animate-fade-in">
                    <div className="max-w-[80%] px-4 py-2.5 rounded-[14px] rounded-tr-[5px] text-[13.5px] leading-relaxed" style={{ backgroundColor: 'var(--text)', color: '#F4F2FE' }}>{msg.text}</div>
                  </div>
                ) : (
                  <div key={msg.id} className="animate-fade-in">
                    <div className="flex items-center gap-2 mb-3">
                      <NetterMark size={24} />
                      <span className="text-[12.5px] font-medium" style={{ color: 'var(--text)' }}>Netter</span>
                    </div>

                    {msg.phase === 'loading' && msg.loadingSteps && (
                      <div className="space-y-2">
                        {msg.loadingSteps.map((step, i) => (
                          <div key={i} className={`flex items-center gap-2.5 text-[12.5px] transition-all duration-300 ${i <= (msg.loadingStep ?? 0) ? 'opacity-100' : 'opacity-30'}`}>
                            {i < (msg.loadingStep ?? 0) ? <CheckCircle size={12} strokeWidth={2} style={{ color: 'var(--up)' }} className="flex-shrink-0" />
                              : i === (msg.loadingStep ?? 0) ? <Loader2 size={12} strokeWidth={2} className="animate-spin flex-shrink-0" style={{ color: 'var(--accent)' }} />
                              : <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ border: '1px solid var(--border-med)' }} />}
                            <span style={{ color: i <= (msg.loadingStep ?? 0) ? 'var(--secondary)' : 'var(--tertiary)' }}>{step}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {(msg.phase === 'streaming' || msg.phase === 'done') && (
                      <div className={msg.phase === 'streaming' ? 'typing-cursor' : ''}>
                        <ul className="space-y-1 list-none">{formatResponse(msg.displayedText || msg.text)}</ul>
                      </div>
                    )}

                    {/* Grounding chips */}
                    {msg.phase === 'done' && !msg.generic && msg.systems && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-4 animate-slide-up">
                        {msg.systems.map(s => <SourceChip key={s} system={s} />)}
                        {msg.confidence && <ConfidenceBadge level={msg.confidence} />}
                      </div>
                    )}

                    {/* Inline analytics dashboard */}
                    {msg.phase === 'done' && msg.dashboard && <AnalyticsDashboard {...msg.dashboard} />}

                    {/* Source records */}
                    {msg.phase === 'done' && msg.sources && msg.sources.length > 0 && (
                      <div className="mt-5 space-y-2 animate-slide-up">
                        <div className="flex items-center gap-1.5">
                          <BookOpen size={11} strokeWidth={1.75} style={{ color: 'var(--tertiary)' }} />
                          <span className="mono-label">Grounded in source records</span>
                        </div>
                        {msg.sources.map((s, i) => (
                          <SourceRowItem key={i} source={s} index={i} onOpen={src2 => setOpenSource({ source: src2, index: i, total: msg.sources!.length })} />
                        ))}
                      </div>
                    )}
                  </div>
                )
              ))}
            </div>
          )}
        </div>

        {/* Composer */}
        <div className="flex-shrink-0 relative">
          <div className="absolute -top-10 left-0 right-0 h-10 pointer-events-none" style={{ background: 'linear-gradient(180deg, rgba(250,250,252,0) 0%, var(--bg) 100%)' }} />
          <div className="pb-6 pt-2 px-7" style={{ backgroundColor: 'var(--bg)' }}>
            <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
              <div className="relative rounded-[16px] transition-all duration-200" style={{
                backgroundColor: 'var(--panel)',
                border: `1px solid ${isFocused ? 'var(--accent)' : 'var(--border)'}`,
                boxShadow: isFocused ? '0 0 0 4px var(--accent-soft), 0 8px 24px -8px rgba(23,21,31,0.10)' : '0 8px 28px -12px rgba(23,21,31,0.12), 0 1px 2px rgba(23,21,31,0.04)',
              }}>
                <div className="flex items-end gap-2 px-4 py-3">
                  <Sparkles size={15} strokeWidth={1.75} style={{ color: isFocused ? 'var(--accent)' : 'var(--tertiary)' }} className="flex-shrink-0 mb-1 transition-colors" />
                  <textarea ref={textareaRef} value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey} onFocus={() => setIsFocused(true)} onBlur={() => setIsFocused(false)}
                    placeholder="Ask anything about your business…" rows={1} disabled={isProcessing}
                    className="flex-1 resize-none bg-transparent text-[13.5px] leading-[1.55] focus:outline-none disabled:opacity-50"
                    style={{ color: 'var(--text)', maxHeight: 160 }} />
                  <button type="submit" disabled={!input.trim() || isProcessing}
                    className="w-8 h-8 rounded-[10px] flex items-center justify-center transition-all duration-200 flex-shrink-0 disabled:cursor-not-allowed"
                    style={{ backgroundColor: input.trim() && !isProcessing ? 'var(--accent)' : 'var(--surface-strong)', color: input.trim() && !isProcessing ? '#fff' : 'var(--quaternary)' }}>
                    {isProcessing ? <Loader2 size={13} strokeWidth={2} className="animate-spin" /> : <ArrowUp size={14} strokeWidth={2.25} />}
                  </button>
                </div>
              </div>
              <div className="text-center mt-2 text-[10.5px]" style={{ color: 'var(--quaternary)' }}>
                Netter grounds answers in your connected systems. Synthetic demo data — figures are illustrative.
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
