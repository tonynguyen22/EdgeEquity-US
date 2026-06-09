# Stock Page Research Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Combine A+B+C into the stock detail page: screenshot-style earnings card, Finnhub logo + richer dashboard styling, detailed financial table, and clearer valuation framework.

**Architecture:** Keep stock pages content-driven via MDX frontmatter. Extend Zod schemas first, then update Finnhub data fetching, components, GOOGL content, and tests. Finnhub logo/profile failures must be nonfatal and fall back to ticker initials.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Zod, Tailwind CSS, MDX frontmatter, Finnhub API, Vitest, React Testing Library.

---

## File Map

- `lib/types.ts`: structured earnings, detailed financials, detailed valuation, company profile type.
- `lib/finnhub.ts`: add Finnhub `/stock/profile2` logo/profile fetcher.
- `app/stocks/[ticker]/page.tsx`: fetch quote + profile; pass richer props.
- `components/VerdictHeader.tsx`: render logo or fallback initial; increase identity hierarchy.
- `components/EarningsCallout.tsx`: A-style highlight card with Revenue, EPS, Net income, 3 key details.
- `components/MdxBody.tsx`: larger narrative typography and visual reading blocks.
- `components/FinancialsTable.tsx`: C-style multi-period grouped data table.
- `components/ValuationScenarios.tsx`: C-style scenario cards with probability, upside, assumptions, range.
- `content/stocks/GOOGL.mdx`: update earnings, financials, valuation data.
- `test/types.test.ts`, `test/finnhub.test.ts`, `test/snapshot.test.tsx`, `test/financials-valuation.test.tsx`: coverage.

---

### Task 1: Extend Stock Types

**Files:**
- Modify: `C:\dev\EdgeQuity US\lib\types.ts`
- Modify: `C:\dev\EdgeQuity US\test\types.test.ts`

- [ ] **Step 1: Write failing schema coverage**

Update `valid.earnings` in `test/types.test.ts` to structured form:

```ts
earnings: {
  period: "Q1 CY2026",
  revenue: { label: "Revenue", actual: "$109.9B", estimate: "$107.2B", surprise: "2.5% beat" },
  eps: { label: "EPS (GAAP)", actual: "$5.11", estimate: "$2.67", surprise: "91.3% beat" },
  netIncome: { label: "Net income", actual: "$34.5B", note: "Margin expansion." },
  keyDetails: ["Search resilient", "Cloud accelerating", "Capex higher"],
},
```

Update `valid.financials`:

```ts
financials: {
  periods: ["FY2023", "FY2024", "FY2025", "Q1'26"],
  groups: [{ group: "Income Statement", rows: [{ label: "Revenue", values: ["$307.4B", "$350.0B", "$402.8B", "$109.9B"] }] }],
},
```

Update `valid.valuation.scenarios.base` etc. to include `probability`, `impliedUpside`, and `assumptions`. Add assertion:

```ts
expect(parsed.earnings.revenue.actual).toBe("$109.9B");
expect(parsed.financials.periods).toContain("FY2025");
expect(parsed.valuation.scenarios.base.assumptions.length).toBeGreaterThan(0);
```

- [ ] **Step 2: Run failing test**

Run: `npm test -- test/types.test.ts`

Expected: schema rejects structured data.

- [ ] **Step 3: Update schema**

In `lib/types.ts`, replace old `earningsSchema`, financial row/group schemas, and valuation schema with:

```ts
const earningsMetricSchema = z.object({ label: z.string(), actual: z.string(), estimate: z.string().optional(), surprise: z.string().optional(), note: z.string().optional() });
const earningsSchema = z.object({ period: z.string(), revenue: earningsMetricSchema, eps: earningsMetricSchema, netIncome: earningsMetricSchema, keyDetails: z.array(z.string()).length(3) });
const financialRowSchema = z.object({ label: z.string(), values: z.array(z.string()).min(1), note: z.string().optional() });
const financialGroupSchema = z.object({ group: z.string(), rows: z.array(financialRowSchema).min(1) });
const financialsSchema = z.object({ periods: z.array(z.string()).min(2), groups: z.array(financialGroupSchema).min(1) });
const scenarioSchema = z.object({ priceTarget: z.number(), probability: z.string(), impliedUpside: z.string(), note: z.string(), assumptions: z.array(z.string()).min(1).max(4) });
const valuationSchema = z.object({ method: z.string(), currentPrice: z.number().optional(), scenarios: z.object({ bull: scenarioSchema, base: scenarioSchema, bear: scenarioSchema }) });
```

Change frontmatter field to `financials: financialsSchema`. Add:

```ts
export type CompanyProfile = { logo: string | null; name: string | null; weburl: string | null; source: "finnhub" | "unavailable" };
```

- [ ] **Step 4: Verify**

Run: `npm test -- test/types.test.ts`

Expected: pass.

---

### Task 2: Fetch Finnhub Logo

**Files:**
- Modify: `C:\dev\EdgeQuity US\lib\finnhub.ts`
- Modify: `C:\dev\EdgeQuity US\test\finnhub.test.ts`

- [ ] **Step 1: Add failing tests**

Add tests for `getCompanyProfile("GOOGL")` success returning `{ logo, name, weburl, source: "finnhub" }` and failure returning `{ logo: null, name: null, weburl: null, source: "unavailable" }`.

- [ ] **Step 2: Run failing test**

Run: `npm test -- test/finnhub.test.ts`

Expected: `getCompanyProfile` export missing.

- [ ] **Step 3: Implement fetcher**

In `lib/finnhub.ts`, add `PROFILE_BASE = "https://finnhub.io/api/v1/stock/profile2"` and:

```ts
export async function getCompanyProfile(ticker: string): Promise<CompanyProfile> {
  const key = process.env.FINNHUB_API_KEY;
  const unavailable = { logo: null, name: null, weburl: null, source: "unavailable" as const };
  if (!key) return unavailable;
  try {
    const res = await fetch(`${PROFILE_BASE}?symbol=${encodeURIComponent(ticker)}&token=${key}`, { next: { revalidate: 86400 } });
    if (!res.ok) return unavailable;
    const data = (await res.json()) as { logo?: string; name?: string; weburl?: string };
    return { logo: data.logo || null, name: data.name || null, weburl: data.weburl || null, source: data.logo || data.name || data.weburl ? "finnhub" : "unavailable" };
  } catch { return unavailable; }
}
```

- [ ] **Step 4: Verify**

Run: `npm test -- test/finnhub.test.ts`

Expected: pass.

---

### Task 3: Build A Earnings Card

**Files:**
- Modify: `C:\dev\EdgeQuity US\components\EarningsCallout.tsx`
- Modify: `C:\dev\EdgeQuity US\app\stocks\[ticker]\page.tsx`
- Modify: `C:\dev\EdgeQuity US\test\snapshot.test.tsx`

- [ ] **Step 1: Add failing component test**

Update `EarningsCallout` test to render props `{ ticker, companyName, earnings }` and assert visible title `Alphabet (GOOGL) Q1 CY2026 Highlights`, labels `Revenue:`, `EPS (GAAP):`, `Net income:`, and three key detail cards.

- [ ] **Step 2: Run failing test**

Run: `npm test -- test/snapshot.test.tsx`

Expected: prop/type mismatch failure.

- [ ] **Step 3: Implement card**

Replace `EarningsCallout` with a rounded `bg-indigo-100/80` panel, `font-serif text-2xl sm:text-3xl` title, metric lines built from `actual`, `estimate`, `surprise`, `note`, and exactly three `keyDetails` pills.

- [ ] **Step 4: Update page call**

Use:

```tsx
<EarningsCallout ticker={fm.ticker} companyName={fm.name.replace(/ Inc\.$/, "")} earnings={fm.earnings} />
```

- [ ] **Step 5: Verify**

Run: `npm test -- test/snapshot.test.tsx`

Expected: pass.

---

### Task 4: Build B Header and Narrative Styling

**Files:**
- Modify: `C:\dev\EdgeQuity US\app\stocks\[ticker]\page.tsx`
- Modify: `C:\dev\EdgeQuity US\components\VerdictHeader.tsx`
- Modify: `C:\dev\EdgeQuity US\components\MdxBody.tsx`
- Modify: `C:\dev\EdgeQuity US\test\snapshot.test.tsx`

- [ ] **Step 1: Add failing logo test**

Render `VerdictHeader` with `logo="https://static.finnhub.io/logo/google.png"`; assert `getByAltText("Alphabet Inc. logo")` exists.

- [ ] **Step 2: Run failing test**

Run: `npm test -- test/snapshot.test.tsx`

Expected: `logo` prop missing.

- [ ] **Step 3: Implement header logo**

Add `logo?: string | null` prop. Render `<img src={logo} alt={`${name} logo`}>` in a 56px rounded square when present; otherwise render ticker initial. Increase company name to `text-3xl` and ticker subtitle to `text-base font-semibold`.

- [ ] **Step 4: Fetch profile in page**

Change import to `getCompanyProfile, getQuote`. Use:

```ts
const [quote, profile] = await Promise.all([getQuote(fm.ticker), getCompanyProfile(fm.ticker)]);
```

Pass `logo={profile.logo}` to `VerdictHeader`.

- [ ] **Step 5: Make body less boring**

In `MdxBody`, increase `h2` to `text-2xl`, `p` to `text-base leading-8`, and wrap paragraphs/list items in subtle white bordered blocks with `shadow-sm`. Keep headings anchored via existing slug logic.

- [ ] **Step 6: Verify**

Run: `npm test -- test/snapshot.test.tsx`

Expected: pass.

---

### Task 5: Build C Detailed Financial Table

**Files:**
- Modify: `C:\dev\EdgeQuity US\components\FinancialsTable.tsx`
- Modify: `C:\dev\EdgeQuity US\app\stocks\[ticker]\page.tsx`
- Create: `C:\dev\EdgeQuity US\test\financials-valuation.test.tsx`

- [ ] **Step 1: Add failing table test**

Create test rendering `FinancialsTable` with `periods: ["FY2023", "FY2024", "FY2025", "Q1'26"]` and grouped row `Revenue` values. Assert `FY2025`, `Income Statement`, and `$402.8B`.

- [ ] **Step 2: Run failing test**

Run: `npm test -- test/financials-valuation.test.tsx`

Expected: component prop mismatch.

- [ ] **Step 3: Implement table**

Change prop to `{ financials }`. Render a bordered card with dark header, horizontal overflow table, periods as columns, group rows as section headers, metric labels sticky left, values right-aligned tabular nums.

- [ ] **Step 4: Update page call**

Use:

```tsx
<FinancialsTable financials={fm.financials} />
```

- [ ] **Step 5: Verify**

Run: `npm test -- test/financials-valuation.test.tsx`

Expected: pass.

---

### Task 6: Build C Detailed Valuation

**Files:**
- Modify: `C:\dev\EdgeQuity US\components\ValuationScenarios.tsx`
- Modify: `C:\dev\EdgeQuity US\app\stocks\[ticker]\page.tsx`
- Modify: `C:\dev\EdgeQuity US\test\financials-valuation.test.tsx`

- [ ] **Step 1: Add failing valuation test**

Render `ValuationScenarios` with `valuation` object. Assert method `DCF + Comparables`, `50% probability`, assumption `Ads grow MSD`, and `$240.00`.

- [ ] **Step 2: Run failing test**

Run: `npm test -- test/financials-valuation.test.tsx`

Expected: component prop mismatch.

- [ ] **Step 3: Implement valuation view**

Change prop to `{ valuation }`. Render a framework card with method/current price header, three scenario cards for Bear/Base/Bull, each showing target, implied upside, probability pill, note, assumption chips, plus a bottom target range bar.

- [ ] **Step 4: Update page call**

Use:

```tsx
<ValuationScenarios valuation={fm.valuation} />
```

- [ ] **Step 5: Verify**

Run: `npm test -- test/financials-valuation.test.tsx`

Expected: pass.

---

### Task 7: Update GOOGL Data

**Files:**
- Modify: `C:\dev\EdgeQuity US\content\stocks\GOOGL.mdx`
- Modify if needed: `C:\dev\EdgeQuity US\test\content.test.ts`

- [ ] **Step 1: Replace frontmatter data**

Update `earnings` to Q1 CY2026 with Revenue `$109.9B`, estimate `$107.2B`, EPS `$5.11`, estimate `$2.67`, Net income `$34.5B`, and exactly three key details.

Update `financials` to periods `FY2023`, `FY2024`, `FY2025`, `Q1'26`, with groups `Income Statement`, `Margins & Cash Flow`, and `Segment Readthrough`.

Update `valuation` to include `currentPrice`, probabilities, implied upside, notes, and assumptions for bull/base/bear.

- [ ] **Step 2: Verify parsing**

Run: `npm test -- test/content.test.ts test/types.test.ts`

Expected: content and schema tests pass.

---

### Task 8: Full Verification and Browser QA

**Files:**
- No planned edits.

- [ ] **Step 1: Run tests**

Run: `npm test`

Expected: all tests pass.

- [ ] **Step 2: Run lint**

Run: `npm run lint`

Expected: exit 0.

- [ ] **Step 3: Run build**

Run: `npm run build`

Expected: Next.js build completes.

- [ ] **Step 4: Browser verify**

Open `http://localhost:3001/stocks/GOOGL` and verify:
- Logo appears from Finnhub, or fallback initial appears if API unavailable.
- Recent earnings card contains Revenue, EPS, Net income, and 3 details.
- Narrative sections have larger font and visual blocks.
- Financials table has multiple periods and grouped metrics.
- Valuation has bull/base/bear, probabilities, assumptions, upside, and range bar.
- Mobile viewport has no overlap; financial table scrolls horizontally.

---

## Self-Review

Coverage: A = Task 3. B = Tasks 2 and 4. C = Tasks 5 and 6. Data = Task 7. Verification = Task 8.

Placeholder scan: no TBD/TODO/placeholders. Tasks name exact files, commands, and expected results.

Type consistency: Task 1 defines all new data structures before component usage.