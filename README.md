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

Without a Finnhub key the site still runs; prices show "N/A" and upside is hidden.

## Tests

```bash
npm run test
```

## Adding a stock

1. Add `content/stocks/<TICKER>.mdx`. Frontmatter is validated by `lib/types.ts`
   (`stockFrontmatterSchema`); the `##` headings in the body become the sticky table of contents.
2. (Optional) Add curated charts to `public/charts/<TICKER>/` and reference them inside the MDX
   body with `<Chart src="revenue_trajectory.png" alt="Revenue trajectory" />`.
3. `git push`, Vercel rebuilds and the stock appears automatically.

### Enabling charts for GOOGL

The seeded `content/stocks/GOOGL.mdx` ships without chart images. To add them, copy the curated
PNGs from your research workflow output into `public/charts/GOOGL/` (e.g. `revenue_trajectory.png`,
`margins.png`, `valuation_football_field.png`, `dcf_sensitivity.png`) and embed `<Chart>` tags in
the relevant sections of the MDX body.

## Deploy

Import the repo into Vercel and set `FINNHUB_API_KEY` in Project -> Settings -> Environment
Variables. No other configuration required.


