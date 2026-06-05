import { useState } from 'react';
import {
  ScanLine, FileText, Sparkles, Package, Link2, Boxes,
  Lightbulb, ShieldCheck, CheckCircle, ArrowRight, Layers,
} from 'lucide-react';
import type { PageId, Tone } from '../types';
import { RAW_REPORT, EXTRACTED_SIGNALS } from '../data';
import { ConfidenceBadge, toneStyle } from '../components/ui/Badge';
import { NetterMark } from '../components/NetterLogo';

interface SignalExtractionProps {
  navigate: (page: PageId, regionId?: string) => void;
}

const SIG = EXTRACTED_SIGNALS;
const confLevel = SIG.confidenceScore >= 95 ? 'very-high' : 'high';

export default function SignalExtraction({ navigate }: SignalExtractionProps) {
  const [extracted, setExtracted] = useState(false);
  const [segmentCreated, setSegmentCreated] = useState(false);

  return (
    <div className="px-8 pt-10 pb-12 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-7">
        <div className="mono-label mb-2">{SIG.region} · Signal extraction</div>
        <h1 className="text-[22px] font-semibold leading-[1.18]" style={{ color: 'var(--text)', letterSpacing: '-0.025em' }}>
          From an unstructured report to structured finance signals
        </h1>
        <p className="text-[13px] leading-relaxed mt-2 max-w-2xl" style={{ color: 'var(--tertiary)' }}>
          Netter reads the regional wrap-up the way a person wrote it, then pulls out clean, typed metrics
          you can trust, segment on, and audit.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* LEFT — raw report */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <FileText size={14} strokeWidth={1.75} style={{ color: 'var(--tertiary)' }} />
            <span className="text-[13px] font-semibold" style={{ color: 'var(--text)' }}>Raw report</span>
          </div>
          <div className="mono-label mb-3">Americas · Q3 wrap</div>
          <div className="rounded-[10px] p-4 mb-4" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border-subtle)' }}>
            <p className="text-[12.5px] italic leading-relaxed" style={{ color: 'var(--secondary)' }}>
              “{RAW_REPORT}”
            </p>
          </div>
          <button
            onClick={() => setExtracted(true)}
            disabled={extracted}
            className="btn-primary w-full py-2.5 rounded-[10px] text-[12.5px] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ScanLine size={14} strokeWidth={2} />
            {extracted ? 'Signals extracted' : 'Extract signals'}
          </button>
          <div className="flex items-center gap-1.5 mt-3 text-[11px]" style={{ color: 'var(--quaternary)' }}>
            <Sparkles size={10} strokeWidth={1.75} style={{ color: 'var(--accent)' }} />
            <span>Netter grounds each signal in the source text.</span>
          </div>
        </div>

        {/* RIGHT — structured signals */}
        {!extracted ? (
          <div
            className="rounded-[14px] flex flex-col items-center justify-center text-center px-8 py-16 animate-fade-in"
            style={{ border: '1px dashed var(--border-med)', backgroundColor: 'var(--bg-muted)', minHeight: 320 }}
          >
            <span
              className="w-11 h-11 rounded-[12px] flex items-center justify-center mb-4"
              style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--border)' }}
            >
              <ScanLine size={18} strokeWidth={1.75} style={{ color: 'var(--quaternary)' }} />
            </span>
            <div className="text-[13px] font-medium mb-1" style={{ color: 'var(--secondary)' }}>Signals will appear here</div>
            <p className="text-[12px] leading-relaxed max-w-xs" style={{ color: 'var(--tertiary)' }}>
              Run extraction to turn the report into structured metrics, drivers and risk flags.
            </p>
          </div>
        ) : (
          <div className="card p-5 animate-slide-up">
            {/* Header */}
            <div className="flex items-center justify-between gap-3 mb-4 pb-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <div className="flex items-center gap-2">
                <NetterMark size={22} radius={7} />
                <span className="text-[13px] font-semibold" style={{ color: 'var(--text)' }}>Structured signals</span>
              </div>
              <ConfidenceBadge level={confLevel} />
            </div>

            {/* Metric tiles */}
            <div className="grid grid-cols-2 gap-2.5 mb-5">
              {SIG.metrics.map((m) => {
                const s = toneStyle(m.tone as Tone);
                return (
                  <div
                    key={m.label}
                    className="rounded-[10px] px-3.5 py-3"
                    style={{ backgroundColor: s.bg, border: `1px solid ${s.border}` }}
                  >
                    <div className="text-[10.5px] mb-1.5" style={{ color: 'var(--tertiary)' }}>{m.label}</div>
                    <div className="text-[15px] font-semibold tabular" style={{ color: s.color, fontVariantNumeric: 'tabular-nums' }}>
                      {m.value}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Key drivers */}
            <div className="mb-5">
              <div className="flex items-center gap-1.5 mb-2.5">
                <Lightbulb size={11} strokeWidth={1.75} style={{ color: 'var(--tertiary)' }} />
                <span className="mono-label">Key drivers</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SIG.drivers.map((d) => (
                  <span
                    key={d}
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-medium"
                    style={{ backgroundColor: 'var(--accent-soft)', border: '1px solid var(--accent-soft-border)', color: 'var(--accent-strong)' }}
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>

            {/* Detail rows */}
            <div className="rounded-[10px] mb-5 divide-y" style={{ border: '1px solid var(--border-subtle)', borderColor: 'var(--border-subtle)' }}>
              {[
                { icon: Package, label: 'Top SKU', value: SIG.topSku },
                { icon: Link2, label: 'Attach rate', value: SIG.attachRate },
                { icon: Boxes, label: 'Supply position', value: SIG.supplyPosition },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Icon size={12} strokeWidth={1.75} style={{ color: 'var(--tertiary)' }} />
                    <span className="text-[11.5px]" style={{ color: 'var(--tertiary)' }}>{label}</span>
                  </div>
                  <span className="text-[12px] font-medium text-right" style={{ color: 'var(--text)' }}>{value}</span>
                </div>
              ))}
            </div>

            {/* Opportunity callout */}
            <div
              className="rounded-[10px] p-3.5 mb-5 flex items-start gap-2.5"
              style={{ backgroundColor: 'var(--accent-soft)', border: '1px solid var(--accent-soft-border)' }}
            >
              <Sparkles size={13} strokeWidth={1.85} className="flex-shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
              <div>
                <div className="mono-label mb-1" style={{ color: 'var(--accent-strong)' }}>Opportunity</div>
                <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--secondary)' }}>{SIG.opportunity}</p>
              </div>
            </div>

            {/* Risk flags */}
            <div className="mb-5">
              <div className="mono-label mb-2.5">Risk flags</div>
              <div className="flex flex-wrap gap-1.5">
                {SIG.riskFlags.map((flag) => {
                  const none = flag.toLowerCase().startsWith('none');
                  if (none) {
                    return (
                      <span
                        key={flag}
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium"
                        style={{ backgroundColor: 'var(--up-soft)', border: '1px solid var(--up-soft-border)', color: 'var(--up-strong)' }}
                      >
                        <CheckCircle size={11} strokeWidth={2} />
                        {flag}
                      </span>
                    );
                  }
                  return (
                    <span
                      key={flag}
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-medium"
                      style={{ backgroundColor: 'var(--down-soft)', border: '1px solid var(--down-soft-border)', color: 'var(--down-strong)' }}
                    >
                      {flag}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Confidence gauge */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck size={11} strokeWidth={2} style={{ color: 'var(--up)' }} />
                  <span className="mono-label">Extraction confidence</span>
                </div>
                <span className="text-[12px] font-semibold tabular" style={{ color: 'var(--up-strong)', fontVariantNumeric: 'tabular-nums' }}>
                  {SIG.confidenceScore}%
                </span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--surface-strong)' }}>
                <div
                  className="progress-bar h-full rounded-full"
                  style={{ width: `${SIG.confidenceScore}%`, backgroundColor: 'var(--up)' }}
                />
              </div>
            </div>

            {/* Create segment */}
            <div className="pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              {!segmentCreated ? (
                <button
                  onClick={() => { setSegmentCreated(true); navigate('segments'); }}
                  className="btn-primary w-full py-2.5 rounded-[10px] text-[12.5px] flex items-center justify-center gap-2"
                >
                  <Layers size={14} strokeWidth={2} />
                  Create segment from these signals
                </button>
              ) : (
                <div
                  className="rounded-[10px] px-3.5 py-3 flex items-center justify-between gap-3 animate-fade-in"
                  style={{ backgroundColor: 'var(--up-soft)', border: '1px solid var(--up-soft-border)' }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle size={14} strokeWidth={2} className="flex-shrink-0" style={{ color: 'var(--up-strong)' }} />
                    <span className="text-[12px] font-medium truncate" style={{ color: 'var(--up-strong)' }}>
                      Segment created — matches {SIG.suggestedSegment}
                    </span>
                  </div>
                  <button
                    onClick={() => navigate('segments')}
                    className="text-[11.5px] font-medium flex items-center gap-1 flex-shrink-0 hover:gap-1.5 transition-all"
                    style={{ color: 'var(--up-strong)' }}
                  >
                    View <ArrowRight size={11} strokeWidth={2} />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 text-[10.5px]" style={{ color: 'var(--quaternary)' }}>
        Synthetic demo data — figures are illustrative.
      </div>
    </div>
  );
}
