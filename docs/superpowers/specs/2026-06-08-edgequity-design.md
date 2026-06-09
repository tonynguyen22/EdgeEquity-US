# EdgeQuity - Design Spec

**Date:** 2026-06-08
**Status:** Approved (brainstorming complete)
**Author:** EdgeQuity

---

## 1. Purpose & Context

EdgeQuity is a personal equity-research website, in the spirit of StockStory, that presents
hand-picked stock ideas with clear BUY/HOLD/SELL recommendations. Research is produced offline
using the `initiating-coverage` equity-research workflow (research doc, financial model, valuation,
charts) and then **distilled** into short, scannable web pages.

**Primary goal:** a polished, simple, light-toned portfolio project suitable for a resume that
demonstrates product thinking, finance literacy, and modern frontend/serverless skills.

**Success criteria:**
- A visitor can understand a stock's verdict in ~10 seconds and read the full distilled research in ~2-3 minutes.
- Adding a new covered stock requires only adding one content file + assets and a `git push` (no code changes).
- Deploys cleanly to Vercel with no database or paid services beyond a free Finnhub key.
- The codebase is small, focused, and easy to explain in an interview.

**Reference point:** The user's previous project (`edge-quity.vercel.app`) felt too modular and too
text-heavy. EdgeQuity deliberately reduces module count and replaces long-form report dumps with a
distilled, navigable, verdict-first format.

---

## 2. Non-Goals (YAGNI)

Explicitly **out of scope** for v1:
- Authentication / user accounts
- Database or headless CMS
- Stock screener, watchlist, portfolio tracking
- Real-time streaming quotes, charts of live price, intraday data
- Comments / social features
- PDF/DOCX download of the full report (the full report is rendered as HTML on the page instead)
- Multi-language UI (content is English)

---

## 3. Tech Stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS
- **Content:** MDX (file-based, in-repo). Library: `next-mdx-remote` (or `@next/mdx`) with
  `gray-matter` for frontmatter parsing.
- **Price data:** Finnhub `/quote` endpoint, fetched **server-side** via a Next.js Route Handler
  (or server component) so the API key is never exposed to the client. Cached with ISR
  (`revalidate` ~300s).
- **Charts:** Pre-generated PNG images (from the equity-research workflow) served from
  `public/charts/<ticker>/`. No client charting library in v1.
- **Fonts:** Geist (or Inter). Numeric values use `tabular-nums`.
- **Hosting:** Vercel.

---

## 4. Information Architecture (Pages)

| Route | Purpose |
|-------|---------|
| `/` | Home: hero pitch + grid of covered-stock cards |
| `/stocks/[ticker]` | Stock detail: verdict-first distilled full report (the core page) |
| `/methodology` | One page explaining the 5-step research process (sells the analyst's capability) |

No other top-level pages in v1.

### 4.1 Home (`/`)
- **Hero:** short headline (e.g. "Equity research, distilled") + 1-2 sentence pitch.
- **Stock grid:** one card per covered stock. Card shows: ticker, company name, rating badge,
  **upside %** (computed from live price -> price target), one-line thesis, optional mini sparkline.
- Cards link to `/stocks/[ticker]`.

### 4.2 Methodology (`/methodology`)
- Narrative of the research pipeline: Company Research -> Financial Modeling -> Valuation ->
  Charts -> Distilled Web Report. Static MDX/JSX content.

---

## 5. Stock Detail Framework (`/stocks/[ticker]`)

**Layout:** single long page with a **sticky Table of Contents** on the left (anchor links,
smooth scroll); content on the right. Mobile: TOC collapses to a top dropdown / hidden.

### A. SNAPSHOT (top, always visible)
1. **Verdict header** - rating badge (BUY = emerald / HOLD = amber / SELL = rose), current price
   (Finnhub) -> price target, **upside %** (computed dynamically), last-updated date.
2. **Investment Thesis** - 3-4 bullets. Each bullet = **why + evidence** (a claim plus a supporting
   data point / source).
3. **Recent Earnings** - a compact callout inside the thesis area: top line (revenue vs.
   estimate / YoY), bottom line (EPS vs. estimate / YoY), and 2-3 key details (segment, guidance, margin).
4. **Key metrics strip** - 4-6 stat cards.

### B. DEEP DIVE (distilled, ~100-200 words + 1 visual per section, navigated via TOC)
1. **Company Overview** - opens with a brief company history, then the business model.
2. **Products & Services**
3. **Industry Overview**
4. **Competitive Edge** *(renamed from "Competitive Landscape")*
5. **Market Opportunity (TAM)**
6. **Financials** - revenue + revenue growth, margins (gross/operating), and balance-sheet majors
   (cash, debt, R&D). **Metric set is data-driven per stock** so sector-specific items can vary.
7. **Valuation** - DCF + comparables, price target, and **scenario analysis** (bull / base / bear).
8. **Risk Overview** - grouped into company / industry / financial / macro; each risk 1-2 sentences.

**Ordering rationale:** thesis -> understand the company -> understand the market -> the numbers ->
valuation -> risks. This mirrors institutional report flow and reads naturally.

### Chart placement
- Financials section: revenue trajectory, margin trend.
- Valuation section: valuation football field, DCF sensitivity heatmap, scenario comparison.
- TAM section: market size evolution.
- Competitive Edge section: competitive positioning / market share.

(Charts are a curated subset - ~5-8 of the 25-35 generated - not all of them.)

---

## 6. Content Model

Each covered stock = **one MDX file** at `content/stocks/<ticker>.mdx`. Structured data lives in
frontmatter; the distilled narrative for the Deep Dive sections lives in the MDX body using `##`
headings (which also generate the sticky TOC).

### 6.1 Frontmatter schema

```yaml
ticker: GOOGL
name: Alphabet Inc.
sector: Communication Services
rating: BUY                 # BUY | HOLD | SELL
priceTarget: 240.00
currency: USD
updated: 2026-06-08
oneLiner: "Dominant search/ads franchise reinvesting AI into a second cloud growth engine."

thesis:                     # 3-4 items, each why + evidence
  - why: "AI is augmenting, not cannibalizing, search monetization."
    evidence: "Q1'26 revenue +21.8% YoY to $109.9B with AI Overviews live in core Search."

earnings:                   # most recent quarter
  period: "Q1 2026"
  topLine: "Revenue $109.9B, +21.8% YoY, ahead of consensus."
  bottomLine: "Operating income expansion; net income beat on Services margin."
  keyDetails:
    - "Google Cloud accelerating with AI workloads."
    - "Capex guided higher for AI infrastructure."

metrics:                    # 4-6 snapshot stat cards
  - label: "Revenue (FY25)"
    value: "$402.8B"
  - label: "Rev growth (YoY)"
    value: "+21.8%"

bull:                       # 3 points
  - "Cloud margin inflection adds a second profit engine."
bear:                       # 3 points
  - "Antitrust remedies could disrupt search distribution."

financials:                 # data-driven, sector-flexible groups
  - group: "Growth"
    rows:
      - { label: "Revenue", value: "$402.8B", change: "+21.8%" }
  - group: "Margins"
    rows:
      - { label: "Gross margin", value: "58%", change: "+120bps" }
  - group: "Balance Sheet"
    rows:
      - { label: "Cash & equivalents", value: "$95B" }
      - { label: "R&D (FY25)", value: "$61.1B" }

valuation:
  method: "DCF + Comparables"
  scenarios:
    bull:  { priceTarget: 280, note: "AI monetization + cloud margin beat" }
    base:  { priceTarget: 240, note: "Steady ad growth, cloud scaling" }
    bear:  { priceTarget: 180, note: "Search disruption + capex drag" }

charts:                     # curated subset; files in public/charts/GOOGL/
  - { src: "revenue_trajectory.png", alt: "Revenue trajectory", section: "financials" }
  - { src: "valuation_football_field.png", alt: "Valuation football field", section: "valuation" }
```

### 6.2 Assets
- Charts: `public/charts/<ticker>/<name>.png`
- (No PDF/DOCX hosting - full report content is the MDX body.)

### 6.3 Adding a stock
Add `content/stocks/<ticker>.mdx` + chart PNGs under `public/charts/<ticker>/`, then `git push`.
Vercel rebuilds and the stock appears on Home and at `/stocks/<ticker>`. No code changes.

---

## 7. Price Integration (Finnhub)

- A server-side function `getQuote(ticker)` calls `https://finnhub.io/api/v1/quote?symbol=<t>&token=<KEY>`.
- API key stored in env var `FINNHUB_API_KEY` (Vercel project env; `.env.local` for dev).
- Implemented as either a Route Handler (`app/api/quote/[ticker]/route.ts`) consumed by server
  components, or called directly in the server component with `fetch(..., { next: { revalidate: 300 } })`.
- **Upside %** = `(priceTarget - currentPrice) / currentPrice`, formatted as a signed percentage.
- **Graceful degradation:** if the quote fetch fails (rate limit / network / unknown symbol),
  render the price target and thesis but show price as "-" and hide upside (no crash).

---

## 8. Visual Design System (clean fintech)

- **Background:** white / off-white (`#FFFFFF` / `#FAFAFA`); generous whitespace.
- **Accent:** teal/emerald for positive/gains and CTAs; muted rose only for SELL/downside; slate for text.
- **Rating colors:** BUY = emerald, HOLD = amber, SELL = rose.
- **Typography:** Geist (or Inter) sans; numbers use `tabular-nums`.
- **Components:** rounded cards, thin shadows, badges, stat cards, sticky TOC, section anchors.
  Mobile-first responsive.
- **Dark mode:** optional, deferred (not required for v1).

---

## 9. File / Directory Structure (proposed)

```
app/
  layout.tsx
  page.tsx                       # Home
  methodology/page.tsx
  stocks/[ticker]/page.tsx       # Stock detail
  api/quote/[ticker]/route.ts    # Finnhub proxy (server-side)
components/
  StockCard.tsx
  VerdictHeader.tsx
  ThesisList.tsx
  EarningsCallout.tsx
  MetricsStrip.tsx
  BullBear.tsx
  FinancialsTable.tsx
  ValuationScenarios.tsx
  RiskList.tsx
  TableOfContents.tsx
  RatingBadge.tsx
  Chart.tsx                      # renders public/charts image
lib/
  content.ts                     # read/parse MDX + frontmatter
  finnhub.ts                     # getQuote()
  format.ts                      # currency / percent / upside helpers
content/
  stocks/*.mdx
public/
  charts/<ticker>/*.png
docs/superpowers/specs/2026-06-08-edgequity-design.md
```

---

## 10. Assumptions & Decisions Locked In

- Price source: Finnhub live quote (server-side, cached). Static price fallback only on fetch failure.
- Full report: rendered as HTML on the stock page (no downloadable file).
- Content: file-based MDX, one file per stock, sector-flexible financials via data-driven groups.
- Charts: curated PNG subset from the workflow; no live charting library.
- Stack: Next.js App Router + TS + Tailwind + MDX on Vercel.
- Pages: Home, Stock detail, Methodology only.

