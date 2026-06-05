# Design system — Meridian × Netter "Talk to my data"

Light, bright-office BI surface. One committed **violet** accent (the Netter assistant
identity). Borders do the structural work; shadows float only. Status colors = finance
meaning. This file is the source of truth for the reskin. Pull from it; do not invent.

## Color tokens (defined as CSS vars in `src/index.css` `:root`, also mirrored in Tailwind)

Neutrals are tinted toward the violet hue (~285) so the greys never read cold-blue.

| Role | Value | Use |
|---|---|---|
| `--bg` | `#FAFAFC` | Page background |
| `--bg-muted` | `#F4F4F8` | Muted section / table header fill |
| `--panel` | `#FFFFFF` | Cards, composer, popovers |
| `--surface` | `rgba(28,22,58,0.035)` | Row hover, chip bg, subtle tint |
| `--surface-strong` | `rgba(28,22,58,0.06)` | Stronger tint, active row |
| `--text` | `#17151F` | Primary text, headings (violet-black) |
| `--secondary` | `#54515E` | Body copy |
| `--tertiary` | `#8A8792` | Metadata, placeholders, muted labels |
| `--quaternary` | `#AEABB6` | Faint hints |
| `--border` | `rgba(23,21,31,0.08)` | Default border |
| `--border-subtle` | `rgba(23,21,31,0.055)` | Internal separators |
| `--border-med` | `rgba(23,21,31,0.13)` | Hover borders |
| **Accent (violet) — the Netter brand** | | |
| `--accent` | `#6D5EE6` | Primary action, brand mark, active nav, primary chart series |
| `--accent-hover` | `#5C4BD6` | Hover |
| `--accent-strong` | `#5341C9` | Violet text on soft fill |
| `--accent-soft` | `rgba(109,94,230,0.09)` | Soft tint (chips, active nav bg, focus) |
| `--accent-soft-border` | `rgba(109,94,230,0.22)` | Soft chip border |
| `--accent-lilac` | `#B9AEF2` | Light bars, secondary chart series, gridline accents |
| **Status — finance meaning** | | |
| `--up` / `--up-strong` | `#0E9F6E` / `#047857` | Positive delta, above plan, growth |
| `--down` / `--down-strong` | `#E5495D` / `#C32F49` | Negative delta, below plan (rose-red, not fire-red) |
| `--watch` / `--watch-strong` | `#E08600` / `#B45309` | Watch / caution / amber |
| `--up-soft` / `--down-soft` / `--watch-soft` | rgba ~0.08 fills | chip backgrounds |

Bans: no `#000`/`#fff` literals in components (use tokens), no gradient text, no
glassmorphism, no `border-left` accent stripes, no soft-purple gradient fields.

## Type

- Inter. `font-feature-settings: 'cv11','ss01','ss03'`, `-0.006em` body tracking.
- Headings: weight 600, tracking `-0.022em` (page titles `~22px`), hero `~30px` `-0.028em`.
- Mono (`ui-monospace, 'SF Mono', Menlo`) for: tickers/IDs (`MER-AMER`), deltas (`+12.8%`),
  money in tables, and `.mono-label` metadata (uppercase 0.6rem tracking-[0.12em] tertiary).
- Sentence case for everything except `.mono-label` metadata chips and table-header labels.

## Radius / shadow / motion

- Radius: chips/pills 999px, small controls 8px, cards 12–14px, composer 16px.
- Shadows only on floating layers: composer `0 8px 28px -12px rgba(23,21,31,.12)`, slideover
  `-16px 0 40px -12px rgba(23,21,31,.14)`, popover `0 8px 24px -8px rgba(23,21,31,.16)`.
  Cards use a 1px border + at most `0 1px 2px rgba(23,21,31,.04)`.
- Motion: ease-out only `cubic-bezier(0.16,1,0.3,1)`, 160–280ms. Charts animate in. No bounce.

## Shared CSS utility classes (provided in `index.css`)

`.card` (white, 1px border, 14px radius), `.card-interactive` (hover lifts border+shadow),
`.btn-primary` (violet `--accent` fill, white text), `.btn-secondary` (white, border),
`.focus-ring`, `.scrollbar-thin`, `.mono-label`, `.sidebar-active` (violet left rail + soft
bg), `.typing-cursor`, `.loading-dot`, `.animate-fade-in`, `.animate-slide-up`,
`.gradient-ignore` none. Use these; don't recreate.

## Domain data — exact exports available from `../data` (TypeScript, already written)

```
REGIONS: Region[]            // {id, code('MER-AMER'…), name, sellout($M), yoy(%), plan(%var), margin(%), trend, color}
KPIS: Kpi[]                  // overview KPI tiles
SELLOUT_BY_REGION            // [{region, value}] for the vertical bar chart ($M)
GROWTH_BY_REGION             // [{region, value}] signed % for horizontal bars
NEXT_STEPS: NextStep[]       // {id, title, detail, impact, tone:'up'|'watch'|'accent'}
TREND_SERIES                 // Record<string, {month,value}[]> finance time series
MARGIN_BY_REGION, CHANNEL_MIX, PLAN_VARIANCE, REVENUE_BRIDGE  // chart datasets
DATASETS: Dataset[]          // connected systems (Sell-out/POS, Finance/ERP, Supply/WMS): {id,name,system,records,freshness,status,owner}
RECORDS: DataRecord[]        // rows for Data sources page: {id, dataset, region, entity, metric, value, date, tags, excerpt, fullText, confidence}
SEGMENTS: Segment[]          // region/product segments (was cohorts): {id,name,description,accounts,revenue($M),share(%),confidence,trend,suggestedAction}
AUDIT_ENTRIES: AuditEntry[]  // query provenance log: {id, query, sources, systemsUsed[], confidence, generatedAt, action, sourceRows[]}
REGION_DETAIL                // deep object for one region (Americas) timeline + kpis + channels
EXTRACTED_SIGNALS, RAW_REPORT // for Signal extraction page
```

Components also available: `src/components/ui/Badge.tsx` exports `Badge`, `DeltaBadge`
({value:number}) → green ↑ / rose ↓ mono pill, `ConfidenceBadge` ({level}),
`TrendBadge`, `SourceChip` ({system}) → small dotted system chip
(Sell-out=violet, Finance=teal-green, Supply=amber). `AnalyticsDashboard` component
(`src/components/AnalyticsDashboard.tsx`) renders the KPI tiles + 3 charts + next steps
block used inside chat answers — reuse it, don't re-chart.

## Page component contracts (each is one file in `src/pages/`, default export)

All receive `navigate: (page: PageId, regionId?: string) => void`. PageIds:
`'overview' | 'ask-netter' | 'data-sources' | 'signal-extraction' | 'segments' | 'trends' | 'region-detail' | 'audit-trail'`.

- **Overview** `{navigate, askNetter}` — exec hub. Big "Ask anything about your business"
  composer that routes to Ask Netter, KPI strip, one grounded insight, quick links.
- **AskNetter** `{navigate, consumePendingQuery?}` — the hero. Scripted finance chat;
  renders answer + SourceChips + ConfidenceBadge + `<AnalyticsDashboard>` inline.
- **DataSources** `{navigate}` — connected systems + searchable record table + row slideover.
- **SignalExtraction** `{navigate}` — raw regional report → structured finance signals + confidence.
- **Segments** `{navigate}` — segment cards + accounts table (reskin of Cohorts).
- **Trends** `{}` — finance multi-chart grid with drill-down panel (reskin of Trends).
- **RegionDetail** `{regionId, navigate}` — one region drill-down: KPIs, sell-out timeline, channels.
- **AuditTrail** `{}` — query provenance log with expandable source rows.

Tone of all copy: plain, operator, sentence case, no em dashes. Footer disclaimer on each
page: "Synthetic demo data — figures are illustrative." Keep it quiet.
