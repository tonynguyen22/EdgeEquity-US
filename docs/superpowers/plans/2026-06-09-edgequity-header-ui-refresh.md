# EdgeQuity Header UI Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refresh the EdgeQuity global header with logo-based branding, quiet outline nav buttons next to the logo, favicon support, disclaimer removal, and full emdash/endash cleanup.

**Architecture:** Keep the change inside the existing Next.js App Router structure. Update `app/layout.tsx` for global shell and metadata, copy the root `logo.png` into `public/logo.png`, and clean punctuation in project-owned text and source files. No new component is needed because the header has two static links.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind CSS 4, TypeScript, Vitest, ESLint.

---

## File Structure

- Modify: `C:\dev\EdgeQuity US\app\layout.tsx`
  - Owns metadata, favicon declaration, global header, page shell, and footer removal.
- Modify: `C:\dev\EdgeQuity US\app\page.tsx`
  - Removes forbidden dash punctuation in homepage prose.
- Modify: `C:\dev\EdgeQuity US\app\methodology\page.tsx`
  - Removes forbidden dash punctuation in metadata and prose.
- Modify: `C:\dev\EdgeQuity US\components\FinancialsTable.tsx`
  - Changes empty display value from forbidden dash glyph to `N/A` and keeps parser compatible with old data.
- Modify: `C:\dev\EdgeQuity US\lib\format.ts`
  - Changes missing upside display from forbidden dash glyph to `N/A`.
- Modify: `C:\dev\EdgeQuity US\README.md`
  - Removes forbidden dash punctuation from docs.
- Modify: `C:\dev\EdgeQuity US\docs\superpowers\plans\2026-06-08-edgequity.md`
  - Removes forbidden dash punctuation from existing plan doc.
- Modify: `C:\dev\EdgeQuity US\docs\superpowers\plans\2026-06-09-stock-page-research-dashboard.md`
  - Removes forbidden dash punctuation from existing plan doc.
- Modify: `C:\dev\EdgeQuity US\docs\superpowers\specs\2026-06-08-edgequity-design.md`
  - Removes forbidden dash punctuation from existing spec doc.
- Create: `C:\dev\EdgeQuity US\public\logo.png`
  - Public static copy of root `logo.png` for favicon and header rendering.

---

### Task 1: Add Header Logo And Quiet Button Nav

**Files:**
- Modify: `C:\dev\EdgeQuity US\app\layout.tsx`
- Create: `C:\dev\EdgeQuity US\public\logo.png`

- [ ] **Step 1: Copy the logo into public assets**

Run:

```powershell
Copy-Item -LiteralPath 'C:\dev\EdgeQuity US\logo.png' -Destination 'C:\dev\EdgeQuity US\public\logo.png' -Force
```

Expected: `public\logo.png` exists and has same file size as root `logo.png`.

- [ ] **Step 2: Replace layout with logo header, metadata icons, and no footer**

Set `C:\dev\EdgeQuity US\app\layout.tsx` to:

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "EdgeQuity: Equity research, distilled",
  description: "Hand-picked stock ideas with clear, concise research and verdicts.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

const navLinks = [
  { href: "/", label: "Ideas" },
  { href: "/methodology", label: "Methodology" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen bg-[#FAFAFA] font-sans text-slate-800 antialiased">
        <header className="border-b border-slate-200 bg-white">
          <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-4 sm:gap-5">
            <Link href="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900">
              <Image
                src="/logo.png"
                alt=""
                width={34}
                height={34}
                className="h-8 w-8 rounded-lg object-contain"
                priority
              />
              <span>
                Edge<span className="text-emerald-600">Quity</span>
              </span>
            </Link>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 leading-none transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-950"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-10">{children}</main>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Run layout verification**

Run:

```powershell
npm run lint
```

Expected: ESLint completes with no errors from `app/layout.tsx`.

- [ ] **Step 4: Commit task changes**

Run:

```powershell
git add app/layout.tsx public/logo.png
git commit -m "feat: refresh global header"
```

Expected: commit succeeds. If repository has unrelated staged changes, use `git diff --cached --name-only` first and commit only after confirming staged content belongs to this work.

---

### Task 2: Replace Forbidden Dash Characters In App Source

**Files:**
- Modify: `C:\dev\EdgeQuity US\app\page.tsx`
- Modify: `C:\dev\EdgeQuity US\app\methodology\page.tsx`
- Modify: `C:\dev\EdgeQuity US\components\FinancialsTable.tsx`
- Modify: `C:\dev\EdgeQuity US\lib\format.ts`

- [ ] **Step 1: Update homepage punctuation**

In `C:\dev\EdgeQuity US\app\page.tsx`, change the paragraph text to:

```tsx
<p className="mt-3 max-w-2xl text-slate-600">
  Hand-picked stock ideas with a clear verdict, the thesis in plain English, and the
  numbers that matter, readable in minutes, not hours.
</p>
```

- [ ] **Step 2: Update methodology metadata and prose**

Set the top metadata and `STEPS` bodies in `C:\dev\EdgeQuity US\app\methodology\page.tsx` to:

```tsx
export const metadata = { title: "Methodology: EdgeQuity" };

const STEPS = [
  {
    n: 1,
    title: "Company Research",
    body: "Business model, products, industry structure, competitive position, and risks, sourced from filings and primary materials.",
  },
  {
    n: 2,
    title: "Financial Modeling",
    body: "A multi-year model: revenue build, margins, cash flow, balance sheet, and Bull/Base/Bear scenarios.",
  },
  {
    n: 3,
    title: "Valuation",
    body: "DCF plus comparables to derive a price target and a clear BUY/HOLD/SELL verdict.",
  },
  {
    n: 4,
    title: "Charts",
    body: "A curated set of visuals: revenue trajectory, margins, valuation football field, DCF sensitivity.",
  },
  {
    n: 5,
    title: "Distilled Web Report",
    body: "The full analysis condensed into a verdict-first page you can read in minutes.",
  },
];
```

Also change the page introduction paragraph to:

```tsx
<p className="mt-3 text-slate-600">
  Every idea follows the same disciplined, five-step process: institutional-grade research,
  distilled into something readable.
</p>
```

- [ ] **Step 3: Update empty financial table display**

In `C:\dev\EdgeQuity US\components\FinancialsTable.tsx`, change missing value rendering to:

```tsx
{isEmptyValue(value) ? "N/A" : value}
```

Keep the parser tolerant of existing dash values by replacing the current return line in `isEmptyValue` with:

```tsx
return normalized === "n/a" || normalized === "na" || normalized === "-" || value.trim() === String.fromCharCode(8212);
```

- [ ] **Step 4: Update missing upside display**

In `C:\dev\EdgeQuity US\lib\format.ts`, change the null return to:

```ts
if (upside === null) return "N/A";
```

- [ ] **Step 5: Run focused tests**

Run:

```powershell
npm test
```

Expected: Vitest passes. If a snapshot or assertion expects the old missing value glyph, update that assertion to `N/A` and rerun.

- [ ] **Step 6: Commit task changes**

Run:

```powershell
git add app/page.tsx app/methodology/page.tsx components/FinancialsTable.tsx lib/format.ts test
git commit -m "fix: remove forbidden dash glyphs from app source"
```

Expected: commit succeeds with only files touched in this task.

---

### Task 3: Replace Forbidden Dash Characters In Docs

**Files:**
- Modify: `C:\dev\EdgeQuity US\README.md`
- Modify: `C:\dev\EdgeQuity US\docs\superpowers\plans\2026-06-08-edgequity.md`
- Modify: `C:\dev\EdgeQuity US\docs\superpowers\plans\2026-06-09-stock-page-research-dashboard.md`
- Modify: `C:\dev\EdgeQuity US\docs\superpowers\specs\2026-06-08-edgequity-design.md`

- [ ] **Step 1: Run project-owned forbidden character scan**

Run:

```powershell
$pattern = "[$([char]0x2014)$([char]0x2013)]"
rg -n $pattern app components lib content docs README.md
```

Expected: matches appear only before edits.

- [ ] **Step 2: Replace docs punctuation**

Use these replacements:

```text
Emdash between sentence clauses -> comma, colon, or period.
Endash in ranges -> hyphen-minus.
Missing value glyph in prose or examples -> N/A.
```

Concrete required README replacements:

```text
prices show "N/A" and upside is hidden.
git push, Vercel rebuilds and the stock appears automatically.
```

Concrete required docs replacements:

```text
Next.js App Router renders three page types: Home, Stock detail, Methodology.
Expected: FAIL, cannot import stockFrontmatterSchema.
expect(formatUpside(null)).toBe("N/A");
if (upside === null) return "N/A";
EdgeQuity Design Spec
Verdict header: rating badge
Investment Thesis: 3-4 bullets
Recent Earnings: a compact callout
Key metrics strip: 4-6 stat cards
Company Overview: opens with a brief company history
Financials: revenue plus revenue growth
Valuation: DCF plus comparables
Risk Overview: grouped into company, industry, financial, macro
Charts are a curated subset, about 5-8 of the 25-35 generated, not all of them.
```

- [ ] **Step 3: Verify no forbidden characters remain**

Run:

```powershell
$pattern = "[$([char]0x2014)$([char]0x2013)]"
rg -n $pattern app components lib content docs README.md
```

Expected: exit code 1 with no matches.

- [ ] **Step 4: Commit docs cleanup**

Run:

```powershell
git add README.md docs/superpowers/plans/2026-06-08-edgequity.md docs/superpowers/plans/2026-06-09-stock-page-research-dashboard.md docs/superpowers/specs/2026-06-08-edgequity-design.md docs/superpowers/specs/2026-06-09-edgequity-header-ui-refresh-design.md docs/superpowers/plans/2026-06-09-edgequity-header-ui-refresh.md
git commit -m "docs: remove forbidden dash glyphs"
```

Expected: commit succeeds with docs only.

---

### Task 4: Final Verification In Browser And CLI

**Files:**
- Verify: `C:\dev\EdgeQuity US\app\layout.tsx`
- Verify: `C:\dev\EdgeQuity US\public\logo.png`

- [ ] **Step 1: Run full static checks**

Run:

```powershell
npm run lint
npm test
npm run build
```

Expected: all commands pass.

- [ ] **Step 2: Start dev server**

Run:

```powershell
npm run dev
```

Expected: Next dev server starts and prints a local URL, usually `http://localhost:3000`.

- [ ] **Step 3: Verify header visually**

Open the local URL in the in-app browser and confirm:

```text
Logo image appears before EdgeQuity text.
Ideas and Methodology appear next to logo text, not on far right.
Both nav links have quiet outline button shapes.
Footer disclaimer sentence is gone.
Favicon uses the logo image.
```

- [ ] **Step 4: Run final forbidden character scan**

Run:

```powershell
$pattern = "[$([char]0x2014)$([char]0x2013)]"
rg -n $pattern app components lib content docs README.md
```

Expected: exit code 1 with no matches.

- [ ] **Step 5: Commit final verification fixes if any**

If Step 1, 3, or 4 required fixes, run:

```powershell
git add app components lib docs README.md public test
git commit -m "chore: finish header refresh verification"
```

Expected: commit succeeds only if there were follow-up fixes.
