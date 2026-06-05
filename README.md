# Talk to MyData — Clinical Notes Intelligence

A polished, front-end-only demo of an enterprise healthcare AI platform that turns unstructured behavioral-health clinical notes into searchable, explainable, structured operational intelligence.

Built for **Luna Joy** (behavioral health / women's mental health provider) as a sales demo.

> ⚠️ **Synthetic demo data only.** No backend. No real AI calls. No APIs. No PHI. All responses are pre-scripted and grounded in mock source notes.

## Features

- **Ask MyData** — ChatGPT/Claude-style chat interface with streaming responses, source citations, and a full clinical-note source panel
- **Structured Extraction** — split view showing how raw clinical notes get transformed into structured operational signals
- **Cohorts** — patient grouping by extracted clinical signals
- **Clinical Notes** — searchable, filterable note browser
- **Trends** — longitudinal charts (anxiety escalation, sleep disruption, missed appointments, cohort comparisons)
- **Patient Detail** — document-style patient profile
- **Sources & Audit Trail** — full traceability of AI insights back to source notes

## Demo flow

1. Open the Overview — type a question in the hero input or click a suggested prompt.
2. The chat opens and streams a grounded answer with expandable source cards.
3. Click any source card to open the full clinical note with the AI-cited excerpt highlighted in place.

### Pre-scripted demo questions

- *"Which patients show worsening anxiety over the last 60 days?"*
- *"Is the patient Luna Rossa currently pregnant?"*
- *"Which patients may be at risk of dropping out of care?"*
- *"Analyze and structure this clinical note"*
- *"Compare postpartum vs anxiety therapy cohorts"*

The keyword matcher routes free-text queries to the closest scripted response (e.g. anything containing "pregnant" → Luna Rossa script). Unrecognized queries get a polite fallback.

## Stack

- React + TypeScript
- Vite
- TailwindCSS
- Recharts
- Lucide React

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173/

## Build

```bash
npm run build
```

## Keyboard shortcut

- `⌘K` / `Ctrl+K` — jump to Ask MyData from anywhere
