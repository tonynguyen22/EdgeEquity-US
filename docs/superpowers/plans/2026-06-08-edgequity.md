# EdgeQuity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a light, simple StockStory-style equity-research website (EdgeQuity) that presents verdict-first distilled stock research from file-based MDX content, with live prices from Finnhub, deployed on Vercel.

**Architecture:** Next.js App Router renders three page types (Home, Stock detail, Methodology). Each covered stock is one MDX file in `content/stocks/` - structured data in frontmatter, distilled narrative in the MDX body (whose `##` headings drive a sticky Table of Contents). Live price comes from a server-side Finnhub fetch (key hidden, ISR-cached); upside % is computed against the file's price target. Curated chart PNGs are served statically.

**Tech Stack:** Next.js (App Router) + TypeScript, Tailwind CSS, MDX (`next-mdx-remote` + `gray-matter` + `zod` for frontmatter validation), Vitest + React Testing Library + jsdom for tests, Finnhub `/quote` API, Vercel hosting.

---

## File Structure

```
app/
  layout.tsx                     # root layout, fonts, global chrome
  globals.css                    # Tailwind + theme tokens
  page.tsx                       # Home
  methodology/page.tsx           # Methodology
  stocks/[ticker]/page.tsx       # Stock detail
  api/quote/[ticker]/route.ts    # Finnhub proxy (server-side)
components/
  RatingBadge.tsx
  StockCard.tsx
  VerdictHeader.tsx
  ThesisList.tsx
  EarningsCallout.tsx
  MetricsStrip.tsx
  BullBear.tsx
  FinancialsTable.tsx
  ValuationScenarios.tsx
  RiskList.tsx
  Chart.tsx
  TableOfContents.tsx
lib/
  types.ts                       # shared TS types + zod schema
  format.ts                      # currency / percent / upside helpers
  content.ts                     # read & parse MDX files
  finnhub.ts                     # getQuote()
  toc.ts                         # extract headings from MDX body
content/
  stocks/GOOGL.mdx
public/
  charts/GOOGL/*.png
test/
  setup.ts
docs/superpowers/...
```

Each `lib/*` file has one responsibility and is unit-tested. Components are presentational and take typed props. The stock detail page composes server data (content + quote) and passes it to client components.

---

## Task 1: Scaffold Next.js project + tooling

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.mjs`, `tailwind.config.ts`, `postcss.config.mjs`, `app/globals.css`, `app/layout.tsx`, `app/page.tsx`
- Create: `vitest.config.ts`, `test/setup.ts`

- [ ] **Step 1: Initialize Next.js app in the current directory**

Run (in `C:\dev\EdgeQuity US`):
```bash
npx create-next-app@latest . --ts --tailwind --app --eslint --src-dir=false --import-alias "@/*" --no-turbopack --use-npm
```
When prompted that the directory is not empty, keep existing files (`docs/`, `report/`, `.gitignore`). If create-next-app refuses, scaffold into a temp dir and copy `app/`, `package.json`, configs over.
Expected: `app/`, `package.json`, `tailwind.config.ts`, `next.config.mjs` created; `npm install` runs.

- [ ] **Step 2: Add testing + content dependencies**

Run:
```bash
npm install next-mdx-remote gray-matter zod
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom @vitejs/plugin-react
```
Expected: packages added to `package.json`.

- [ ] **Step 3: Configure Vitest**

Create `vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./test/setup.ts"],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, ".") },
  },
});
```

Create `test/setup.ts`:
```ts
import "@testing-library/jest-dom/vitest";
```

Add scripts to `package.json` (merge into existing `"scripts"`):
```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- [ ] **Step 4: Verify the toolchain runs**

Run:
```bash
npm run test
```
Expected: Vitest runs and reports "No test files found" (exit 0) - toolchain works.

Run:
```bash
npm run build
```
Expected: Next.js build succeeds with the default scaffold.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js app with Tailwind, MDX deps, and Vitest"
```

---

## Task 2: Shared types + zod frontmatter schema

**Files:**
- Create: `lib/types.ts`
- Test: `test/types.test.ts`

- [ ] **Step 1: Write the failing test**

Create `test/types.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { stockFrontmatterSchema } from "@/lib/types";

const valid = {
  ticker: "GOOGL",
  name: "Alphabet Inc.",
  sector: "Communication Services",
  rating: "BUY",
  priceTarget: 240,
  currency: "USD",
  updated: "2026-06-08",
  oneLiner: "Search and AI compounder.",
  thesis: [{ why: "AI augments search", evidence: "Q1'26 rev +21.8%" }],
  earnings: {
    period: "Q1 2026",
    topLine: "Revenue $109.9B, +21.8% YoY",
    bottomLine: "EPS beat",
    keyDetails: ["Cloud accelerating"],
  },
  metrics: [{ label: "Revenue (FY25)", value: "$402.8B" }],
  bull: ["Cloud margin inflection"],
  bear: ["Antitrust risk"],
  financials: [
    { group: "Growth", rows: [{ label: "Revenue", value: "$402.8B", change: "+21.8%" }] },
  ],
  valuation: {
    method: "DCF + Comparables",
    scenarios: {
      bull: { priceTarget: 280, note: "AI beat" },
      base: { priceTarget: 240, note: "Steady growth" },
      bear: { priceTarget: 180, note: "Search disruption" },
    },
  },
  charts: [{ src: "revenue_trajectory.png", alt: "Revenue", section: "financials" }],
};

describe("stockFrontmatterSchema", () => {
  it("parses a valid frontmatter object", () => {
    const parsed = stockFrontmatterSchema.parse(valid);
    expect(parsed.ticker).toBe("GOOGL");
    expect(parsed.rating).toBe("BUY");
  });

  it("rejects an invalid rating", () => {
    expect(() => stockFrontmatterSchema.parse({ ...valid, rating: "STRONG_BUY" })).toThrow();
  });

  it("requires a price target", () => {
    const { priceTarget, ...rest } = valid;
    expect(() => stockFrontmatterSchema.parse(rest)).toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- types`
Expected: FAIL - cannot import `stockFrontmatterSchema` (module not found).

- [ ] **Step 3: Write the implementation**

Create `lib/types.ts`:
```ts
import { z } from "zod";

export const ratingSchema = z.enum(["BUY", "HOLD", "SELL"]);
export type Rating = z.infer<typeof ratingSchema>;

const thesisItemSchema = z.object({ why: z.string(), evidence: z.string() });
const earningsSchema = z.object({
  period: z.string(),
  topLine: z.string(),
  bottomLine: z.string(),
  keyDetails: z.array(z.string()).min(1),
});
const metricSchema = z.object({ label: z.string(), value: z.string() });
const financialRowSchema = z.object({
  label: z.string(),
  value: z.string(),
  change: z.string().optional(),
});
const financialGroupSchema = z.object({
  group: z.string(),
  rows: z.array(financialRowSchema).min(1),
});
const scenarioSchema = z.object({ priceTarget: z.number(), note: z.string() });
const valuationSchema = z.object({
  method: z.string(),
  scenarios: z.object({
    bull: scenarioSchema,
    base: scenarioSchema,
    bear: scenarioSchema,
  }),
});
const chartSchema = z.object({
  src: z.string(),
  alt: z.string(),
  section: z.string(),
});

export const stockFrontmatterSchema = z.object({
  ticker: z.string(),
  name: z.string(),
  sector: z.string(),
  rating: ratingSchema,
  priceTarget: z.number(),
  currency: z.string().default("USD"),
  updated: z.string(),
  oneLiner: z.string(),
  thesis: z.array(thesisItemSchema).min(1).max(4),
  earnings: earningsSchema,
  metrics: z.array(metricSchema).min(1),
  bull: z.array(z.string()).min(1),
  bear: z.array(z.string()).min(1),
  financials: z.array(financialGroupSchema).min(1),
  valuation: valuationSchema,
  charts: z.array(chartSchema).default([]),
});

export type StockFrontmatter = z.infer<typeof stockFrontmatterSchema>;

export type Quote = {
  current: number | null;
  source: "finnhub" | "unavailable";
};

export type Stock = {
  frontmatter: StockFrontmatter;
  body: string; // raw MDX body (deep-dive narrative)
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- types`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add lib/types.ts test/types.test.ts
git commit -m "feat: add stock frontmatter schema and shared types"
```

---

## Task 3: Formatting helpers

**Files:**
- Create: `lib/format.ts`
- Test: `test/format.test.ts`

- [ ] **Step 1: Write the failing test**

Create `test/format.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { formatCurrency, formatPercent, computeUpside, formatUpside } from "@/lib/format";

describe("formatCurrency", () => {
  it("formats USD with two decimals", () => {
    expect(formatCurrency(240, "USD")).toBe("$240.00");
  });
});

describe("formatPercent", () => {
  it("formats a signed percent", () => {
    expect(formatPercent(0.218)).toBe("+21.8%");
    expect(formatPercent(-0.05)).toBe("-5.0%");
  });
});

describe("computeUpside", () => {
  it("computes upside ratio from price and target", () => {
    expect(computeUpside(200, 240)).toBeCloseTo(0.2, 5);
  });
  it("returns null when price is missing", () => {
    expect(computeUpside(null, 240)).toBeNull();
  });
});

describe("formatUpside", () => {
  it("renders a dash when upside is null", () => {
    expect(formatUpside(null)).toBe("N/A");
  });
  it("renders a signed percent otherwise", () => {
    expect(formatUpside(0.2)).toBe("+20.0%");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- format`
Expected: FAIL - module `@/lib/format` not found.

- [ ] **Step 3: Write the implementation**

Create `lib/format.ts`:
```ts
export function formatCurrency(value: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(ratio: number, digits = 1): string {
  const sign = ratio > 0 ? "+" : ratio < 0 ? "-" : "";
  return `${sign}${(Math.abs(ratio) * 100).toFixed(digits)}%`;
}

export function computeUpside(price: number | null, target: number): number | null {
  if (price === null || price === 0) return null;
  return (target - price) / price;
}

export function formatUpside(upside: number | null): string {
  if (upside === null) return "N/A";
  return formatPercent(upside);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- format`
Expected: PASS (all cases).

- [ ] **Step 5: Commit**

```bash
git add lib/format.ts test/format.test.ts
git commit -m "feat: add currency/percent/upside formatting helpers"
```

---

## Task 4: Content layer (read & parse MDX)

**Files:**
- Create: `lib/content.ts`
- Create: `content/stocks/TEST.mdx` (fixture used by tests, kept in repo)
- Test: `test/content.test.ts`

- [ ] **Step 1: Create the test fixture content file**

Create `content/stocks/TEST.mdx`:
```mdx
---
ticker: TEST
name: Test Corp.
sector: Technology
rating: HOLD
priceTarget: 100
currency: USD
updated: 2026-06-08
oneLiner: A fixture used by automated tests.
thesis:
  - why: It exists for tests.
    evidence: This file is in the repo.
earnings:
  period: Q1 2026
  topLine: Revenue flat YoY.
  bottomLine: EPS in line.
  keyDetails:
    - Nothing notable.
metrics:
  - label: Revenue
    value: $1.0B
bull:
  - Stable cash flow.
bear:
  - No growth.
financials:
  - group: Growth
    rows:
      - { label: Revenue, value: $1.0B, change: "+0.0%" }
valuation:
  method: DCF
  scenarios:
    bull: { priceTarget: 120, note: Upside case. }
    base: { priceTarget: 100, note: Base case. }
    bear: { priceTarget: 80, note: Downside case. }
charts: []
---

## Company Overview

Test Corp. is a fixture company.

## Risk Overview

No real risks.
```

- [ ] **Step 2: Write the failing test**

Create `test/content.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { getAllStocks, getStockByTicker, getAllTickers } from "@/lib/content";

describe("content layer", () => {
  it("lists tickers including the TEST fixture", () => {
    expect(getAllTickers()).toContain("TEST");
  });

  it("loads and validates a stock by ticker", () => {
    const stock = getStockByTicker("TEST");
    expect(stock).not.toBeNull();
    expect(stock!.frontmatter.name).toBe("Test Corp.");
    expect(stock!.frontmatter.rating).toBe("HOLD");
    expect(stock!.body).toContain("Company Overview");
  });

  it("returns null for an unknown ticker", () => {
    expect(getStockByTicker("NOPE")).toBeNull();
  });

  it("returns every stock with valid frontmatter", () => {
    const all = getAllStocks();
    expect(all.length).toBeGreaterThan(0);
    for (const s of all) expect(typeof s.frontmatter.ticker).toBe("string");
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npm run test -- content`
Expected: FAIL - module `@/lib/content` not found.

- [ ] **Step 4: Write the implementation**

Create `lib/content.ts`:
```ts
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { stockFrontmatterSchema, type Stock } from "@/lib/types";

const CONTENT_DIR = path.join(process.cwd(), "content", "stocks");

export function getAllTickers(): string[] {
  if (!fs.existsSync(CONTENT_DIR)) return [];
  return fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""));
}

export function getStockByTicker(ticker: string): Stock | null {
  const filePath = path.join(CONTENT_DIR, `${ticker}.mdx`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const frontmatter = stockFrontmatterSchema.parse(data);
  return { frontmatter, body: content };
}

export function getAllStocks(): Stock[] {
  return getAllTickers()
    .map((t) => getStockByTicker(t))
    .filter((s): s is Stock => s !== null);
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npm run test -- content`
Expected: PASS (4 tests).

- [ ] **Step 6: Commit**

```bash
git add lib/content.ts content/stocks/TEST.mdx test/content.test.ts
git commit -m "feat: add MDX content loader with frontmatter validation"
```

---

## Task 5: TOC extraction from MDX body

**Files:**
- Create: `lib/toc.ts`
- Test: `test/toc.test.ts`

- [ ] **Step 1: Write the failing test**

Create `test/toc.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { extractHeadings, slugify } from "@/lib/toc";

const body = `
## Company Overview

text

## Competitive Edge

more text

### A sub heading

## Risk Overview
`;

describe("slugify", () => {
  it("creates url-safe anchors", () => {
    expect(slugify("Market Opportunity (TAM)")).toBe("market-opportunity-tam");
  });
});

describe("extractHeadings", () => {
  it("extracts only level-2 headings in order", () => {
    const headings = extractHeadings(body);
    expect(headings).toEqual([
      { text: "Company Overview", slug: "company-overview" },
      { text: "Competitive Edge", slug: "competitive-edge" },
      { text: "Risk Overview", slug: "risk-overview" },
    ]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- toc`
Expected: FAIL - module `@/lib/toc` not found.

- [ ] **Step 3: Write the implementation**

Create `lib/toc.ts`:
```ts
export type Heading = { text: string; slug: string };

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[()]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function extractHeadings(body: string): Heading[] {
  const headings: Heading[] = [];
  for (const line of body.split("\n")) {
    const match = /^##\s+(.+?)\s*$/.exec(line);
    if (match) {
      const text = match[1].trim();
      headings.push({ text, slug: slugify(text) });
    }
  }
  return headings;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- toc`
Expected: PASS (2 tests). Note the `###` line is ignored.

- [ ] **Step 5: Commit**

```bash
git add lib/toc.ts test/toc.test.ts
git commit -m "feat: extract level-2 headings for sticky table of contents"
```

---

## Task 6: Finnhub quote helper + API route

**Files:**
- Create: `lib/finnhub.ts`
- Create: `app/api/quote/[ticker]/route.ts`
- Test: `test/finnhub.test.ts`

- [ ] **Step 1: Write the failing test**

Create `test/finnhub.test.ts`:
```ts
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getQuote } from "@/lib/finnhub";

describe("getQuote", () => {
  beforeEach(() => {
    process.env.FINNHUB_API_KEY = "test-key";
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns current price on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ c: 195.2 }),
      }),
    );
    const quote = await getQuote("GOOGL");
    expect(quote).toEqual({ current: 195.2, source: "finnhub" });
  });

  it("returns unavailable when fetch fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    const quote = await getQuote("GOOGL");
    expect(quote).toEqual({ current: null, source: "unavailable" });
  });

  it("returns unavailable when fetch throws", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network")));
    const quote = await getQuote("GOOGL");
    expect(quote.source).toBe("unavailable");
  });

  it("returns unavailable when price is zero/missing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ c: 0 }) }));
    const quote = await getQuote("GOOGL");
    expect(quote).toEqual({ current: null, source: "unavailable" });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- finnhub`
Expected: FAIL - module `@/lib/finnhub` not found.

- [ ] **Step 3: Write the implementation**

Create `lib/finnhub.ts`:
```ts
import type { Quote } from "@/lib/types";

const BASE = "https://finnhub.io/api/v1/quote";

export async function getQuote(ticker: string): Promise<Quote> {
  const key = process.env.FINNHUB_API_KEY;
  if (!key) return { current: null, source: "unavailable" };
  try {
    const res = await fetch(`${BASE}?symbol=${encodeURIComponent(ticker)}&token=${key}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return { current: null, source: "unavailable" };
    const data = (await res.json()) as { c?: number };
    if (!data.c || data.c <= 0) return { current: null, source: "unavailable" };
    return { current: data.c, source: "finnhub" };
  } catch {
    return { current: null, source: "unavailable" };
  }
}
```

Create `app/api/quote/[ticker]/route.ts`:
```ts
import { NextResponse } from "next/server";
import { getQuote } from "@/lib/finnhub";

export const revalidate = 300;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ ticker: string }> },
) {
  const { ticker } = await params;
  const quote = await getQuote(ticker.toUpperCase());
  return NextResponse.json(quote);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- finnhub`
Expected: PASS (4 tests).

- [ ] **Step 5: Add env example**

Create `.env.local.example`:
```
FINNHUB_API_KEY=your_finnhub_key_here
```
(`.env*.local` is already gitignored; commit only the `.example`.)

- [ ] **Step 6: Commit**

```bash
git add lib/finnhub.ts app/api/quote/[ticker]/route.ts test/finnhub.test.ts .env.local.example
git commit -m "feat: add server-side Finnhub quote helper and API route"
```

---

## Task 7: Theme tokens, fonts, and RatingBadge

**Files:**
- Modify: `app/globals.css`, `app/layout.tsx`, `tailwind.config.ts`
- Create: `components/RatingBadge.tsx`
- Test: `test/rating-badge.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `test/rating-badge.test.tsx`:
```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { RatingBadge } from "@/components/RatingBadge";

describe("RatingBadge", () => {
  it("renders the rating text", () => {
    render(<RatingBadge rating="BUY" />);
    expect(screen.getByText("BUY")).toBeInTheDocument();
  });

  it("uses emerald styling for BUY", () => {
    render(<RatingBadge rating="BUY" />);
    expect(screen.getByText("BUY").className).toContain("emerald");
  });

  it("uses rose styling for SELL", () => {
    render(<RatingBadge rating="SELL" />);
    expect(screen.getByText("SELL").className).toContain("rose");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- rating-badge`
Expected: FAIL - module `@/components/RatingBadge` not found.

- [ ] **Step 3: Write the implementation**

Create `components/RatingBadge.tsx`:
```tsx
import type { Rating } from "@/lib/types";

const STYLES: Record<Rating, string> = {
  BUY: "bg-emerald-100 text-emerald-700 ring-emerald-600/20",
  HOLD: "bg-amber-100 text-amber-700 ring-amber-600/20",
  SELL: "bg-rose-100 text-rose-700 ring-rose-600/20",
};

export function RatingBadge({ rating }: { rating: Rating }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ring-1 ring-inset ${STYLES[rating]}`}
    >
      {rating}
    </span>
  );
}
```

Set up fonts + base theme. Replace `app/layout.tsx` with:
```tsx
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "EdgeQuity - Equity research, distilled",
  description: "Hand-picked stock ideas with clear, concise research and verdicts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.className}>
      <body className="min-h-screen bg-[#FAFAFA] text-slate-800 antialiased">
        <header className="border-b border-slate-200 bg-white">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-lg font-bold tracking-tight text-slate-900">
              Edge<span className="text-emerald-600">Quity</span>
            </Link>
            <div className="flex gap-6 text-sm font-medium text-slate-600">
              <Link href="/" className="hover:text-slate-900">Ideas</Link>
              <Link href="/methodology" className="hover:text-slate-900">Methodology</Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-10">{children}</main>
        <footer className="mx-auto max-w-5xl px-4 py-10 text-xs text-slate-400">
          EdgeQuity is a personal research project. Not investment advice.
        </footer>
      </body>
    </html>
  );
}
```

Run: `npm install geist` (Geist font package).

Ensure `app/globals.css` keeps the Tailwind directives at top:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root { color-scheme: light; }
html { scroll-behavior: smooth; }
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- rating-badge`
Expected: PASS (3 tests).

- [ ] **Step 5: Verify build**

Run: `npm run build`
Expected: build succeeds.

- [ ] **Step 6: Commit**

```bash
git add app/layout.tsx app/globals.css components/RatingBadge.tsx test/rating-badge.test.tsx package.json package-lock.json
git commit -m "feat: add theme, Geist font, site chrome, and RatingBadge"
```

---

## Task 8: StockCard + Home page

**Files:**
- Create: `components/StockCard.tsx`
- Modify: `app/page.tsx`
- Test: `test/stock-card.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `test/stock-card.test.tsx`:
```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StockCard } from "@/components/StockCard";

describe("StockCard", () => {
  const props = {
    ticker: "GOOGL",
    name: "Alphabet Inc.",
    rating: "BUY" as const,
    oneLiner: "Search and AI compounder.",
    upside: 0.23,
  };

  it("renders ticker, name, and one-liner", () => {
    render(<StockCard {...props} />);
    expect(screen.getByText("GOOGL")).toBeInTheDocument();
    expect(screen.getByText("Alphabet Inc.")).toBeInTheDocument();
    expect(screen.getByText("Search and AI compounder.")).toBeInTheDocument();
  });

  it("shows formatted upside", () => {
    render(<StockCard {...props} />);
    expect(screen.getByText("+23.0%")).toBeInTheDocument();
  });

  it("links to the stock detail page", () => {
    render(<StockCard {...props} />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/stocks/GOOGL");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- stock-card`
Expected: FAIL - module `@/components/StockCard` not found.

- [ ] **Step 3: Write the implementation**

Create `components/StockCard.tsx`:
```tsx
import Link from "next/link";
import type { Rating } from "@/lib/types";
import { RatingBadge } from "@/components/RatingBadge";
import { formatUpside } from "@/lib/format";

export type StockCardProps = {
  ticker: string;
  name: string;
  rating: Rating;
  oneLiner: string;
  upside: number | null;
};

export function StockCard({ ticker, name, rating, oneLiner, upside }: StockCardProps) {
  const positive = upside !== null && upside >= 0;
  return (
    <Link
      href={`/stocks/${ticker}`}
      className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="text-lg font-bold tracking-tight text-slate-900">{ticker}</div>
          <div className="text-sm text-slate-500">{name}</div>
        </div>
        <RatingBadge rating={rating} />
      </div>
      <p className="mt-3 text-sm text-slate-600">{oneLiner}</p>
      <div className="mt-4 text-sm font-medium">
        <span className="text-slate-400">Upside </span>
        <span className={`tabular-nums ${positive ? "text-emerald-600" : "text-rose-600"}`}>
          {formatUpside(upside)}
        </span>
      </div>
    </Link>
  );
}
```

Replace `app/page.tsx`:
```tsx
import { getAllStocks } from "@/lib/content";
import { getQuote } from "@/lib/finnhub";
import { computeUpside } from "@/lib/format";
import { StockCard } from "@/components/StockCard";

export const revalidate = 300;

export default async function HomePage() {
  const stocks = getAllStocks().filter((s) => s.frontmatter.ticker !== "TEST");

  const cards = await Promise.all(
    stocks.map(async (s) => {
      const quote = await getQuote(s.frontmatter.ticker);
      return {
        ticker: s.frontmatter.ticker,
        name: s.frontmatter.name,
        rating: s.frontmatter.rating,
        oneLiner: s.frontmatter.oneLiner,
        upside: computeUpside(quote.current, s.frontmatter.priceTarget),
      };
    }),
  );

  return (
    <div>
      <section className="mb-12">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Equity research, distilled.
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Hand-picked stock ideas with a clear verdict, the thesis in plain English, and the
          numbers that matter - readable in minutes, not hours.
        </p>
      </section>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <StockCard key={c.ticker} {...c} />
        ))}
      </section>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- stock-card`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add components/StockCard.tsx app/page.tsx test/stock-card.test.tsx
git commit -m "feat: add StockCard and Home page grid with live upside"
```

---

## Task 9: Snapshot components (VerdictHeader, ThesisList, EarningsCallout, MetricsStrip)

**Files:**
- Create: `components/VerdictHeader.tsx`, `components/ThesisList.tsx`, `components/EarningsCallout.tsx`, `components/MetricsStrip.tsx`
- Test: `test/snapshot.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `test/snapshot.test.tsx`:
```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { VerdictHeader } from "@/components/VerdictHeader";
import { ThesisList } from "@/components/ThesisList";
import { EarningsCallout } from "@/components/EarningsCallout";
import { MetricsStrip } from "@/components/MetricsStrip";

describe("VerdictHeader", () => {
  it("shows price, target, and upside", () => {
    render(
      <VerdictHeader
        ticker="GOOGL"
        name="Alphabet Inc."
        rating="BUY"
        price={200}
        priceTarget={240}
        currency="USD"
        updated="2026-06-08"
      />,
    );
    expect(screen.getByText("GOOGL")).toBeInTheDocument();
    expect(screen.getByText("$240.00")).toBeInTheDocument();
    expect(screen.getByText("+20.0%")).toBeInTheDocument();
  });

  it("shows a dash when price is unavailable", () => {
    render(
      <VerdictHeader
        ticker="GOOGL"
        name="Alphabet Inc."
        rating="BUY"
        price={null}
        priceTarget={240}
        currency="USD"
        updated="2026-06-08"
      />,
    );
    expect(screen.getByText("-")).toBeInTheDocument();
  });
});

describe("ThesisList", () => {
  it("renders why and evidence for each bullet", () => {
    render(<ThesisList items={[{ why: "AI augments search", evidence: "Rev +21.8%" }]} />);
    expect(screen.getByText("AI augments search")).toBeInTheDocument();
    expect(screen.getByText("Rev +21.8%")).toBeInTheDocument();
  });
});

describe("EarningsCallout", () => {
  it("renders period, top line, bottom line, and details", () => {
    render(
      <EarningsCallout
        earnings={{
          period: "Q1 2026",
          topLine: "Revenue $109.9B",
          bottomLine: "EPS beat",
          keyDetails: ["Cloud accelerating"],
        }}
      />,
    );
    expect(screen.getByText(/Q1 2026/)).toBeInTheDocument();
    expect(screen.getByText("Revenue $109.9B")).toBeInTheDocument();
    expect(screen.getByText("Cloud accelerating")).toBeInTheDocument();
  });
});

describe("MetricsStrip", () => {
  it("renders each metric label and value", () => {
    render(<MetricsStrip metrics={[{ label: "Revenue", value: "$402.8B" }]} />);
    expect(screen.getByText("Revenue")).toBeInTheDocument();
    expect(screen.getByText("$402.8B")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- snapshot`
Expected: FAIL - snapshot component modules not found.

- [ ] **Step 3: Write the implementations**

Create `components/VerdictHeader.tsx`:
```tsx
import type { Rating } from "@/lib/types";
import { RatingBadge } from "@/components/RatingBadge";
import { formatCurrency, formatUpside, computeUpside } from "@/lib/format";

export type VerdictHeaderProps = {
  ticker: string;
  name: string;
  rating: Rating;
  price: number | null;
  priceTarget: number;
  currency: string;
  updated: string;
};

export function VerdictHeader(props: VerdictHeaderProps) {
  const { ticker, name, rating, price, priceTarget, currency, updated } = props;
  const upside = computeUpside(price, priceTarget);
  const positive = upside !== null && upside >= 0;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{ticker}</h1>
            <RatingBadge rating={rating} />
          </div>
          <p className="text-slate-500">{name}</p>
        </div>
        <div className="text-right">
          <div className="text-sm text-slate-400">Price -> Target</div>
          <div className="text-lg font-semibold tabular-nums text-slate-900">
            {price === null ? "-" : formatCurrency(price, currency)}
            <span className="px-1 text-slate-400">-></span>
            {formatCurrency(priceTarget, currency)}
          </div>
          <div className={`text-sm font-semibold tabular-nums ${positive ? "text-emerald-600" : "text-rose-600"}`}>
            {formatUpside(upside)} upside
          </div>
        </div>
      </div>
      <div className="mt-4 text-xs text-slate-400">Updated {updated}</div>
    </div>
  );
}
```

Create `components/ThesisList.tsx`:
```tsx
export type ThesisItem = { why: string; evidence: string };

export function ThesisList({ items }: { items: ThesisItem[] }) {
  return (
    <ol className="space-y-4">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700">
            {i + 1}
          </span>
          <div>
            <p className="font-medium text-slate-900">{item.why}</p>
            <p className="text-sm text-slate-500">{item.evidence}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
```

Create `components/EarningsCallout.tsx`:
```tsx
export type Earnings = {
  period: string;
  topLine: string;
  bottomLine: string;
  keyDetails: string[];
};

export function EarningsCallout({ earnings }: { earnings: Earnings }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
      <div className="text-sm font-semibold text-slate-900">
        Recent earnings * {earnings.period}
      </div>
      <dl className="mt-3 space-y-2 text-sm">
        <div>
          <dt className="font-medium text-slate-700">Top line</dt>
          <dd className="text-slate-600">{earnings.topLine}</dd>
        </div>
        <div>
          <dt className="font-medium text-slate-700">Bottom line</dt>
          <dd className="text-slate-600">{earnings.bottomLine}</dd>
        </div>
      </dl>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
        {earnings.keyDetails.map((d, i) => (
          <li key={i}>{d}</li>
        ))}
      </ul>
    </div>
  );
}
```

Create `components/MetricsStrip.tsx`:
```tsx
export type Metric = { label: string; value: string };

export function MetricsStrip({ metrics }: { metrics: Metric[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {metrics.map((m, i) => (
        <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-400">{m.label}</div>
          <div className="mt-1 text-lg font-semibold tabular-nums text-slate-900">{m.value}</div>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- snapshot`
Expected: PASS (all cases).

- [ ] **Step 5: Commit**

```bash
git add components/VerdictHeader.tsx components/ThesisList.tsx components/EarningsCallout.tsx components/MetricsStrip.tsx test/snapshot.test.tsx
git commit -m "feat: add snapshot components (verdict, thesis, earnings, metrics)"
```

---

## Task 10: Deep-dive components (BullBear, FinancialsTable, ValuationScenarios, RiskList, Chart)

**Files:**
- Create: `components/BullBear.tsx`, `components/FinancialsTable.tsx`, `components/ValuationScenarios.tsx`, `components/RiskList.tsx`, `components/Chart.tsx`
- Test: `test/deepdive.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `test/deepdive.test.tsx`:
```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BullBear } from "@/components/BullBear";
import { FinancialsTable } from "@/components/FinancialsTable";
import { ValuationScenarios } from "@/components/ValuationScenarios";
import { Chart } from "@/components/Chart";

describe("BullBear", () => {
  it("renders bull and bear points", () => {
    render(<BullBear bull={["Cloud upside"]} bear={["Antitrust risk"]} />);
    expect(screen.getByText("Cloud upside")).toBeInTheDocument();
    expect(screen.getByText("Antitrust risk")).toBeInTheDocument();
  });
});

describe("FinancialsTable", () => {
  it("renders groups, labels, values, and changes", () => {
    render(
      <FinancialsTable
        groups={[{ group: "Growth", rows: [{ label: "Revenue", value: "$402.8B", change: "+21.8%" }] }]}
      />,
    );
    expect(screen.getByText("Growth")).toBeInTheDocument();
    expect(screen.getByText("Revenue")).toBeInTheDocument();
    expect(screen.getByText("$402.8B")).toBeInTheDocument();
    expect(screen.getByText("+21.8%")).toBeInTheDocument();
  });
});

describe("ValuationScenarios", () => {
  it("renders bull/base/bear targets", () => {
    render(
      <ValuationScenarios
        method="DCF + Comparables"
        scenarios={{
          bull: { priceTarget: 280, note: "AI beat" },
          base: { priceTarget: 240, note: "Steady" },
          bear: { priceTarget: 180, note: "Disruption" },
        }}
      />,
    );
    expect(screen.getByText("$280.00")).toBeInTheDocument();
    expect(screen.getByText("$240.00")).toBeInTheDocument();
    expect(screen.getByText("$180.00")).toBeInTheDocument();
  });
});

describe("Chart", () => {
  it("renders an image with src and alt", () => {
    render(<Chart ticker="GOOGL" src="revenue_trajectory.png" alt="Revenue trajectory" />);
    const img = screen.getByAltText("Revenue trajectory") as HTMLImageElement;
    expect(img.getAttribute("src")).toContain("/charts/GOOGL/revenue_trajectory.png");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- deepdive`
Expected: FAIL - deep-dive component modules not found.

- [ ] **Step 3: Write the implementations**

Create `components/BullBear.tsx`:
```tsx
export function BullBear({ bull, bear }: { bull: string[]; bear: string[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
        <h3 className="mb-3 text-sm font-semibold text-emerald-700">Bull case</h3>
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
          {bull.map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      </div>
      <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-5">
        <h3 className="mb-3 text-sm font-semibold text-rose-700">Bear case</h3>
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
          {bear.map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      </div>
    </div>
  );
}
```

Create `components/FinancialsTable.tsx`:
```tsx
type Row = { label: string; value: string; change?: string };
type Group = { group: string; rows: Row[] };

export function FinancialsTable({ groups }: { groups: Group[] }) {
  return (
    <div className="space-y-6">
      {groups.map((g, gi) => (
        <div key={gi}>
          <h3 className="mb-2 text-sm font-semibold text-slate-900">{g.group}</h3>
          <table className="w-full text-sm">
            <tbody>
              {g.rows.map((r, ri) => (
                <tr key={ri} className="border-b border-slate-100 last:border-0">
                  <td className="py-2 text-slate-600">{r.label}</td>
                  <td className="py-2 text-right font-medium tabular-nums text-slate-900">{r.value}</td>
                  <td className="py-2 pl-4 text-right tabular-nums text-emerald-600">{r.change ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
```

Create `components/ValuationScenarios.tsx`:
```tsx
import { formatCurrency } from "@/lib/format";

type Scenario = { priceTarget: number; note: string };
type Scenarios = { bull: Scenario; base: Scenario; bear: Scenario };

const ORDER: { key: keyof Scenarios; label: string; tone: string }[] = [
  { key: "bull", label: "Bull", tone: "text-emerald-600" },
  { key: "base", label: "Base", tone: "text-slate-900" },
  { key: "bear", label: "Bear", tone: "text-rose-600" },
];

export function ValuationScenarios({
  method,
  scenarios,
}: {
  method: string;
  scenarios: Scenarios;
}) {
  return (
    <div>
      <p className="mb-4 text-sm text-slate-500">Methodology: {method}</p>
      <div className="grid gap-4 sm:grid-cols-3">
        {ORDER.map(({ key, label, tone }) => (
          <div key={key} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-sm font-semibold text-slate-500">{label}</div>
            <div className={`mt-1 text-xl font-bold tabular-nums ${tone}`}>
              {formatCurrency(scenarios[key].priceTarget)}
            </div>
            <p className="mt-2 text-sm text-slate-600">{scenarios[key].note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

Create `components/RiskList.tsx`:
```tsx
export function RiskList({ risks }: { risks: string[] }) {
  return (
    <ul className="space-y-2 text-sm text-slate-700">
      {risks.map((r, i) => (
        <li key={i} className="flex gap-2">
          <span className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-rose-400" />
          <span>{r}</span>
        </li>
      ))}
    </ul>
  );
}
```

Create `components/Chart.tsx`:
```tsx
/* eslint-disable @next/next/no-img-element */
export function Chart({ ticker, src, alt }: { ticker: string; src: string; alt: string }) {
  return (
    <figure className="my-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <img src={`/charts/${ticker}/${src}`} alt={alt} className="w-full" loading="lazy" />
      <figcaption className="px-4 py-2 text-xs text-slate-400">{alt}</figcaption>
    </figure>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- deepdive`
Expected: PASS (all cases).

- [ ] **Step 5: Commit**

```bash
git add components/BullBear.tsx components/FinancialsTable.tsx components/ValuationScenarios.tsx components/RiskList.tsx components/Chart.tsx test/deepdive.test.tsx
git commit -m "feat: add deep-dive components (bull/bear, financials, valuation, risk, chart)"
```

---

## Task 11: TableOfContents component

**Files:**
- Create: `components/TableOfContents.tsx`
- Test: `test/table-of-contents.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `test/table-of-contents.test.tsx`:
```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TableOfContents } from "@/components/TableOfContents";

describe("TableOfContents", () => {
  const headings = [
    { text: "Company Overview", slug: "company-overview" },
    { text: "Risk Overview", slug: "risk-overview" },
  ];

  it("renders a link per heading pointing to its anchor", () => {
    render(<TableOfContents headings={headings} />);
    const overview = screen.getByRole("link", { name: "Company Overview" });
    expect(overview).toHaveAttribute("href", "#company-overview");
    expect(screen.getByRole("link", { name: "Risk Overview" })).toHaveAttribute(
      "href",
      "#risk-overview",
    );
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- table-of-contents`
Expected: FAIL - module `@/components/TableOfContents` not found.

- [ ] **Step 3: Write the implementation**

Create `components/TableOfContents.tsx`:
```tsx
import type { Heading } from "@/lib/toc";

export function TableOfContents({ headings }: { headings: Heading[] }) {
  if (headings.length === 0) return null;
  return (
    <nav className="sticky top-8 hidden lg:block">
      <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
        On this page
      </div>
      <ul className="space-y-2 border-l border-slate-200 text-sm">
        {headings.map((h) => (
          <li key={h.slug}>
            <a
              href={`#${h.slug}`}
              className="-ml-px block border-l border-transparent pl-4 text-slate-500 hover:border-emerald-500 hover:text-slate-900"
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- table-of-contents`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/TableOfContents.tsx test/table-of-contents.test.tsx
git commit -m "feat: add sticky table of contents component"
```

---

## Task 12: Stock detail page (MDX rendering + assembly)

**Files:**
- Create: `app/stocks/[ticker]/page.tsx`
- Create: `components/MdxBody.tsx` (renders MDX with anchored `h2` + Chart components)
- Modify: `next.config.mjs` (only if MDX page rendering requires it - `next-mdx-remote/rsc` does not)

- [ ] **Step 1: Write the MDX body renderer**

Create `components/MdxBody.tsx`:
```tsx
import { MDXRemote } from "next-mdx-remote/rsc";
import { slugify } from "@/lib/toc";
import { Chart } from "@/components/Chart";

function headingText(children: React.ReactNode): string {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(headingText).join("");
  return "";
}

export function MdxBody({ source, ticker }: { source: string; ticker: string }) {
  const components = {
    h2: (props: { children?: React.ReactNode }) => {
      const id = slugify(headingText(props.children));
      return (
        <h2 id={id} className="mt-10 scroll-mt-8 text-xl font-bold tracking-tight text-slate-900">
          {props.children}
        </h2>
      );
    },
    h3: (props: { children?: React.ReactNode }) => (
      <h3 className="mt-6 text-base font-semibold text-slate-900">{props.children}</h3>
    ),
    p: (props: { children?: React.ReactNode }) => (
      <p className="mt-3 text-sm leading-relaxed text-slate-600">{props.children}</p>
    ),
    ul: (props: { children?: React.ReactNode }) => (
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">{props.children}</ul>
    ),
    // Allow <Chart src="..." alt="..." /> inside MDX bodies.
    Chart: (props: { src: string; alt: string }) => <Chart ticker={ticker} {...props} />,
  };
  return <MDXRemote source={source} components={components} />;
}
```

- [ ] **Step 2: Write the stock detail page**

Create `app/stocks/[ticker]/page.tsx`:
```tsx
import { notFound } from "next/navigation";
import { getAllTickers, getStockByTicker } from "@/lib/content";
import { getQuote } from "@/lib/finnhub";
import { extractHeadings } from "@/lib/toc";
import { VerdictHeader } from "@/components/VerdictHeader";
import { ThesisList } from "@/components/ThesisList";
import { EarningsCallout } from "@/components/EarningsCallout";
import { MetricsStrip } from "@/components/MetricsStrip";
import { BullBear } from "@/components/BullBear";
import { FinancialsTable } from "@/components/FinancialsTable";
import { ValuationScenarios } from "@/components/ValuationScenarios";
import { TableOfContents } from "@/components/TableOfContents";
import { MdxBody } from "@/components/MdxBody";

export const revalidate = 300;

export function generateStaticParams() {
  return getAllTickers()
    .filter((t) => t !== "TEST")
    .map((ticker) => ({ ticker }));
}

export default async function StockPage({
  params,
}: {
  params: Promise<{ ticker: string }>;
}) {
  const { ticker } = await params;
  const stock = getStockByTicker(ticker.toUpperCase());
  if (!stock) notFound();

  const fm = stock.frontmatter;
  const quote = await getQuote(fm.ticker);
  const headings = extractHeadings(stock.body);

  return (
    <div className="lg:grid lg:grid-cols-[1fr_220px] lg:gap-10">
      <article className="min-w-0 space-y-8">
        <VerdictHeader
          ticker={fm.ticker}
          name={fm.name}
          rating={fm.rating}
          price={quote.current}
          priceTarget={fm.priceTarget}
          currency={fm.currency}
          updated={fm.updated}
        />

        <section>
          <h2 className="mb-4 text-lg font-bold text-slate-900">The bottom line</h2>
          <ThesisList items={fm.thesis} />
          <div className="mt-6">
            <EarningsCallout earnings={fm.earnings} />
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-bold text-slate-900">Key metrics</h2>
          <MetricsStrip metrics={fm.metrics} />
        </section>

        <section>
          <h2 className="mb-4 text-lg font-bold text-slate-900">Bull vs. bear</h2>
          <BullBear bull={fm.bull} bear={fm.bear} />
        </section>

        {/* Deep-dive narrative (Company Overview ... Risk Overview) from MDX body */}
        <section className="border-t border-slate-200 pt-6">
          <MdxBody source={stock.body} ticker={fm.ticker} />
        </section>

        <section id="financials" className="scroll-mt-8 border-t border-slate-200 pt-6">
          <h2 className="mb-4 text-xl font-bold text-slate-900">Financials</h2>
          <FinancialsTable groups={fm.financials} />
        </section>

        <section id="valuation" className="scroll-mt-8 border-t border-slate-200 pt-6">
          <h2 className="mb-4 text-xl font-bold text-slate-900">Valuation</h2>
          <ValuationScenarios method={fm.valuation.method} scenarios={fm.valuation.scenarios} />
        </section>
      </article>

      <aside>
        <TableOfContents
          headings={[
            ...headings,
            { text: "Financials", slug: "financials" },
            { text: "Valuation", slug: "valuation" },
          ]}
        />
      </aside>
    </div>
  );
}
```

Note: the narrative deep-dive sections (Company Overview, Products & Services, Industry Overview, Competitive Edge, Market Opportunity, Risk Overview) live as `##` headings in the MDX body and are rendered by `MdxBody`; their anchors come from `extractHeadings`. Financials and Valuation are structured data rendered after the narrative, with their own anchors appended to the TOC.

- [ ] **Step 3: Run the full test suite**

Run: `npm run test`
Expected: PASS (all prior tests still green; no new unit test for the page - it is covered by an E2E build check).

- [ ] **Step 4: Verify build + static generation**

Run: `npm run build`
Expected: build succeeds and reports the `/stocks/[ticker]` route generating params (at minimum `TEST` is filtered out; once GOOGL exists it generates GOOGL).

- [ ] **Step 5: Commit**

```bash
git add app/stocks/[ticker]/page.tsx components/MdxBody.tsx
git commit -m "feat: add stock detail page with MDX deep-dive and sticky TOC"
```

---

## Task 13: Methodology page

**Files:**
- Create: `app/methodology/page.tsx`

- [ ] **Step 1: Write the page**

Create `app/methodology/page.tsx`:
```tsx
export const metadata = { title: "Methodology - EdgeQuity" };

const STEPS = [
  { n: 1, title: "Company Research", body: "Business model, products, industry structure, competitive position, and risks - sourced from filings and primary materials." },
  { n: 2, title: "Financial Modeling", body: "A multi-year model: revenue build, margins, cash flow, balance sheet, and Bull/Base/Bear scenarios." },
  { n: 3, title: "Valuation", body: "DCF plus comparables to derive a price target and a clear BUY/HOLD/SELL verdict." },
  { n: 4, title: "Charts", body: "A curated set of visuals - revenue trajectory, margins, valuation football field, DCF sensitivity." },
  { n: 5, title: "Distilled Web Report", body: "The full analysis condensed into a verdict-first page you can read in minutes." },
];

export default function MethodologyPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">How EdgeQuity works</h1>
      <p className="mt-3 text-slate-600">
        Every idea follows the same disciplined, five-step process - institutional-grade research,
        distilled into something readable.
      </p>
      <ol className="mt-8 space-y-6">
        {STEPS.map((s) => (
          <li key={s.n} className="flex gap-4">
            <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-emerald-100 font-semibold text-emerald-700">
              {s.n}
            </span>
            <div>
              <h2 className="font-semibold text-slate-900">{s.title}</h2>
              <p className="text-sm text-slate-600">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

Run: `npm run build`
Expected: `/methodology` route builds.

- [ ] **Step 3: Commit**

```bash
git add app/methodology/page.tsx
git commit -m "feat: add methodology page"
```

---

## Task 14: Seed the first real stock (Alphabet / GOOGL)

**Files:**
- Create: `content/stocks/GOOGL.mdx`
- Create: `public/charts/GOOGL/*.png` (copied from the existing workflow output)

- [ ] **Step 1: Copy curated charts into public**

The workflow output lives in `report/Task4_Charts/` (see `report/Task4_Charts/chart_index.txt`). Copy a curated subset into `public/charts/GOOGL/`. If the PNG files are not present locally yet, create the folder and add them when available; the page degrades gracefully (broken-image alt text) until then, but for a complete seed include at least:
- `revenue_trajectory.png` (from `chart_02`/`chart_03`)
- `margins.png` (from `chart_10`/`chart_11`)
- `valuation_football_field.png` (from `chart_32`)
- `dcf_sensitivity.png` (from `chart_28`)

Run (PowerShell, adjust source names to actual files):
```powershell
New-Item -ItemType Directory -Force -Path "public/charts/GOOGL"
Copy-Item "report/Task4_Charts/chart_03_revenue_by_product_stacked_area.png" "public/charts/GOOGL/revenue_trajectory.png"
Copy-Item "report/Task4_Charts/chart_11_ebitda_margin_progression.png" "public/charts/GOOGL/margins.png"
Copy-Item "report/Task4_Charts/chart_32_valuation_football_field.png" "public/charts/GOOGL/valuation_football_field.png"
Copy-Item "report/Task4_Charts/chart_28_dcf_sensitivity_heatmap.png" "public/charts/GOOGL/dcf_sensitivity.png"
```
Expected: four PNGs in `public/charts/GOOGL/`.

- [ ] **Step 2: Write the GOOGL content file**

Create `content/stocks/GOOGL.mdx` using data distilled from
`report/Task1_Research/Alphabet_Research_Document_2026-06-08.md` and
`report/Task3_Valuation/Alphabet_Valuation_Analysis_2026-06-08.md`. Frontmatter must satisfy
`stockFrontmatterSchema` (see Task 2). Use the real numbers already in the research doc (FY2025
revenue $402.8B, R&D $61.1B, Q1'26 revenue $109.9B +21.8% YoY). The body holds the distilled
narrative (~100-200 words per `##` section):

```mdx
---
ticker: GOOGL
name: Alphabet Inc.
sector: Communication Services
rating: BUY
priceTarget: 240
currency: USD
updated: 2026-06-08
oneLiner: Dominant search/ads franchise reinvesting AI into a second cloud growth engine.
thesis:
  - why: AI is augmenting, not cannibalizing, core search monetization.
    evidence: Q1'26 revenue rose 21.8% YoY to $109.9B with AI Overviews live in Search.
  - why: Google Cloud is becoming a real second profit engine.
    evidence: Cloud is scaling on AI workloads as the segment turns structurally profitable.
  - why: Heavy AI capex is funded by an exceptional cash machine.
    evidence: FY2025 operating income of $129.0B and R&D of $61.1B funded internally.
earnings:
  period: Q1 2026
  topLine: Revenue $109.9B, up 21.8% YoY from $90.2B, ahead of consensus.
  bottomLine: Operating income expansion driven by Services margin discipline.
  keyDetails:
    - Google Cloud accelerating on AI demand.
    - Capex guided higher for AI infrastructure.
    - Search resilient despite AI-interface concerns.
metrics:
  - label: Revenue (FY25)
    value: $402.8B
  - label: Rev growth (YoY)
    value: "+21.8%"
  - label: Operating income (FY25)
    value: $129.0B
  - label: R&D (FY25)
    value: $61.1B
bull:
  - Cloud margin inflection adds a durable second profit engine.
  - AI Overviews deepen engagement and open new ad formats.
  - Waymo is a low-cost option on autonomous mobility.
bear:
  - Antitrust remedies could disrupt search distribution agreements.
  - AI inference costs may compress search margins.
  - Capex could outrun AI monetization near term.
financials:
  - group: Growth
    rows:
      - { label: Revenue (FY25), value: $402.8B, change: "+21.8%" }
      - { label: Q1'26 revenue, value: $109.9B, change: "+21.8%" }
  - group: Profitability
    rows:
      - { label: Operating income (FY25), value: $129.0B }
      - { label: Net income (FY25), value: $132.2B }
  - group: Balance Sheet & Investment
    rows:
      - { label: R&D (FY25), value: $61.1B, change: "+24%" }
valuation:
  method: DCF + Comparables
  scenarios:
    bull: { priceTarget: 280, note: AI monetization plus cloud margin beat. }
    base: { priceTarget: 240, note: Steady ad growth with cloud scaling. }
    bear: { priceTarget: 180, note: Search disruption plus capex drag. }
charts:
  - { src: revenue_trajectory.png, alt: Revenue trajectory, section: financials }
  - { src: margins.png, alt: Margin progression, section: financials }
  - { src: valuation_football_field.png, alt: Valuation football field, section: valuation }
  - { src: dcf_sensitivity.png, alt: DCF sensitivity, section: valuation }
---

## Company Overview

Founded as Google in 1998 and reorganized under Alphabet in 2015, the company monetizes
large-scale consumer attention through auction-based advertising while reinvesting in cloud and
AI. FY2025 revenue was $402.8B with operating income of $129.0B. The economic core remains Google
Services (Search, YouTube, Android, Chrome, Play), with Google Cloud as the fastest-growing
segment and Other Bets (e.g. Waymo) as long-duration options.

## Products & Services

Search anchors the advertising engine and is evolving toward AI-assisted answers via AI Overviews
and Gemini. YouTube spans long-form, Shorts, subscriptions, and connected TV. Android, Chrome,
Play, Maps, and Workspace form the platform layer. Google Cloud sells compute, BigQuery, Vertex
AI, security, and Workspace - increasingly the monetization path for AI infrastructure.

## Industry Overview

Alphabet competes across digital advertising, cloud computing, AI software/infrastructure, app
ecosystems, and streaming video. Digital advertising keeps taking share from offline media; cloud
grows as enterprises migrate workloads and adopt AI. Regulation - antitrust, privacy, AI, and app
store rules - is a defining structural feature of every one of these markets.

## Competitive Edge

Durable advantages come from data scale, global infrastructure, custom TPUs, AI research depth,
product breadth, and advertiser relationships. The sharpest rivals are Microsoft (Azure, OpenAI,
Copilot), Amazon (AWS, retail media), Meta (social/ads), Apple (iOS distribution), and AI-native
players like OpenAI and Anthropic that challenge the search interface directly.

## Market Opportunity (TAM)

Several overlapping pools: digital advertising (still growing with CTV, commerce, and SMB
adoption), enterprise cloud (multiples of current Cloud revenue), AI software/agents (both TAM
expansion and TAM defense), and optional upside from Waymo. The constraint is execution and
regulatory permission, not a shortage of addressable market.

## Risk Overview

Key risks: search disruption from AI interfaces; AI productization execution vs. OpenAI/Microsoft;
antitrust remedies against search distribution; rising capital intensity outrunning AI
monetization; advertising cyclicality; cloud competition; and macro/FX exposure given large
non-US revenue.
```

- [ ] **Step 3: Verify build generates the GOOGL route**

Run: `npm run build`
Expected: build output lists `/stocks/GOOGL` as a generated route.

- [ ] **Step 4: Manually verify locally (optional but recommended)**

Run: `npm run dev` and open `http://localhost:3000` then `http://localhost:3000/stocks/GOOGL`.
Expected: Home shows a GOOGL card; the detail page shows verdict header (price "-" without a
Finnhub key, real price with one), thesis, earnings, metrics, bull/bear, narrative with working
TOC anchors, financials, and valuation scenarios.

- [ ] **Step 5: Commit**

```bash
git add content/stocks/GOOGL.mdx public/charts/GOOGL
git commit -m "content: seed Alphabet (GOOGL) coverage"
```

---

## Task 15: README + deployment notes

**Files:**
- Create: `README.md`

- [ ] **Step 1: Write the README**

Create `README.md`:
```markdown
# EdgeQuity

A light, StockStory-style equity-research site. Hand-picked stock ideas presented verdict-first,
with distilled research, live prices (Finnhub), and curated charts. Built with Next.js + Tailwind +
MDX, deployed on Vercel.

## Local development

```bash
npm install
cp .env.local.example .env.local   # add your FINNHUB_API_KEY
npm run dev
```

Without a Finnhub key the site still runs; prices show "-" and upside is hidden.

## Tests

```bash
npm run test
```

## Adding a stock

1. Add `content/stocks/<TICKER>.mdx` (frontmatter validated by `lib/types.ts`).
2. Add curated charts to `public/charts/<TICKER>/`.
3. `git push` - Vercel rebuilds and the stock appears automatically.

## Deploy

Import the repo into Vercel and set `FINNHUB_API_KEY` in Project -> Settings -> Environment
Variables. No other configuration required.
```

- [ ] **Step 2: Final full verification**

Run: `npm run test`
Expected: all tests PASS.

Run: `npm run build`
Expected: production build succeeds with Home, `/methodology`, `/stocks/GOOGL`, and `/api/quote/[ticker]` present.

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: add README with setup, testing, and deploy instructions"
```

---

## Self-Review (against the spec)

**1. Spec coverage**
- Section 3 Tech stack -> Task 1 (Next/TS/Tailwind), Task 1 (MDX/zod), Task 6 (Finnhub), Task 1 (Vitest). âœ“
- Section 4 Pages: Home -> Task 8; Stock detail -> Task 12; Methodology -> Task 13. âœ“
- Section 5 Snapshot (verdict/thesis/earnings/metrics) -> Task 9; Deep-dive sections -> Task 12 body + Tasks 10/12 for Financials & Valuation; sticky TOC -> Tasks 5/11/12; Competitive Edge rename -> Task 14 content heading. âœ“
- Section 6 Content model (MDX + frontmatter + data-driven financials + add-a-stock flow) -> Tasks 2, 4, 14. âœ“
- Section 7 Finnhub (server-side, env key, upside, graceful degradation) -> Tasks 3, 6, 9. âœ“
- Section 8 Visual system (white bg, emerald/amber/rose, Geist, tabular-nums) -> Tasks 7-11. âœ“
- Section 9 File structure -> matches Tasks 1-13. âœ“
- Section 2 Non-goals (no auth/DB/CMS/PDF) -> nothing in the plan introduces them. âœ“

**2. Placeholder scan**
- Every code step contains full code. The only conditional is Task 14 Step 1 (copy real PNGs whose exact source filenames depend on the workflow zip); source names referenced from `chart_index.txt` and the page degrades gracefully if a file is missing. No "TBD"/"implement later" steps. âœ“

**3. Type consistency**
- `Quote` (`{ current: number|null; source }`), `Rating`, `StockFrontmatter`, `Heading` defined in Tasks 2/5 and used consistently in Tasks 6-12. `computeUpside(price, target)` and `formatUpside` signatures consistent across Tasks 3, 8, 9. `getQuote`, `getStockByTicker`, `getAllTickers`, `getAllStocks`, `extractHeadings` names match between definition and use. âœ“

No gaps found.


