import type { StockFrontmatter } from "@/lib/types";

type Earnings = StockFrontmatter["earnings"];

type EarningsCalloutProps = {
  ticker: string;
  companyName: string;
  earnings: Earnings;
};

function MetricLine({ metric }: { metric: Earnings["revenue"] }) {
  const detail = [
    metric.actual,
    metric.estimate ? `vs analyst estimates of ${metric.estimate}` : null,
    metric.surprise ? `(${metric.surprise})` : null,
    metric.note,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <p className="text-base leading-7 text-indigo-950 sm:text-lg">
      <span className="font-extrabold">{metric.label}:</span> {detail}
    </p>
  );
}

export function EarningsCallout({ ticker, companyName, earnings }: EarningsCalloutProps) {
  return (
    <section className="rounded-lg border border-indigo-100 bg-indigo-100/80 p-6 text-indigo-950 shadow-sm">
      <h2 className="font-serif text-2xl font-bold leading-tight tracking-normal sm:text-3xl">
        {companyName} ({ticker}) {earnings.period} Highlights
      </h2>
      <div className="mt-6 space-y-4">
        <MetricLine metric={earnings.revenue} />
        <MetricLine metric={earnings.eps} />
        <MetricLine metric={earnings.netIncome} />
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {earnings.keyDetails.map((detail) => (
          <div key={detail} className="rounded-md bg-white/60 p-3 text-sm font-semibold leading-5 text-indigo-950">
            {detail}
          </div>
        ))}
      </div>
    </section>
  );
}