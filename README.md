# Meridian · Talk to your data — Netter demo

A self-contained, **fully scripted** product demo of *Talk to your data*: a conversational
finance / BI surface built on the **Netter** platform for **Meridian**, a fictional global
consumer-electronics brand. A Retail Director asks business questions in plain English;
Netter answers from the company's sell-out, finance and supply systems, shows the sources it
grounded each answer in, and generates the supporting analytics inline.

There is no backend and no model call. Every answer is deterministic and synthetic. The
point is the experience, for a walkthrough video.

## Run

```bash
npm install
npm run dev
```

Then open the printed local URL.

## What to show

- **Overview** — the morning briefing: ask box, quarter KPIs, and what Netter flagged.
- **Ask Netter** — the centerpiece. Click a suggested question (or type one) and watch Netter
  stage its thinking, stream the answer, attach grounding chips (Sell-out / Finance / Supply +
  a confidence read), render a live analytics dashboard, and link to the exact source records.
  Try: *"Which regions are driving Q3 performance, and where are we below plan?"*
- **Data sources** — the three connected systems and a browsable, grounded record table.
- **Signal extraction** — an unstructured regional report turned into structured signals.
- **Segments**, **Trends**, **Region detail** — the supporting analytics surfaces.
- **Sources & audit** — every answer logged with the systems and records behind it.

`⌘K` jumps to Ask Netter from anywhere.

## Design

Light, calm operator UI with one committed violet accent (the Netter brand). Structure comes
from 1px borders; color carries finance meaning (up / down / watch / grounded). Tokens and the
component contract live in `DESIGN.md`; product framing lives in `PRODUCT.md`.

Stack: React + Vite + TypeScript + Tailwind + Recharts. All data is in `src/data/`.
