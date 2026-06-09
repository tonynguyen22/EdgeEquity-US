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

export default function MethodologyPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">How EdgeQuity works</h1>
      <p className="mt-3 text-slate-600">
        Every idea follows the same disciplined, five-step process: institutional-grade research,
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


