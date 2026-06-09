import { formatCurrency, formatTargetCurrency } from "@/lib/format";
import type { StockFrontmatter } from "@/lib/types";

type Valuation = StockFrontmatter["valuation"];
type ScenarioKey = keyof Valuation["scenarios"];

const ORDER: { key: ScenarioKey; label: string; tone: string; bar: string }[] = [
  { key: "bear", label: "Bear", tone: "text-rose-700", bar: "bg-rose-500" },
  { key: "base", label: "Base", tone: "text-slate-900", bar: "bg-slate-900" },
  { key: "bull", label: "Bull", tone: "text-emerald-700", bar: "bg-emerald-500" },
];

export function ValuationScenarios({ valuation }: { valuation: Valuation }) {
  const targets = ORDER.map(({ key }) => valuation.scenarios[key].priceTarget);
  const min = Math.min(...targets);
  const max = Math.max(...targets);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-950">Valuation Framework</h3>
          <p className="text-sm font-medium text-slate-500">{valuation.method}</p>
        </div>
        {valuation.currentPrice ? (
          <div className="text-right text-sm text-slate-500">
            Current price
            <div className="text-lg font-bold tabular-nums text-slate-900">{formatCurrency(valuation.currentPrice)}</div>
          </div>
        ) : null}
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {ORDER.map(({ key, label, tone }) => {
          const scenario = valuation.scenarios[key];
          return (
            <article key={key} className="rounded-lg border border-slate-200 p-4">
              <div className="flex items-center justify-between gap-3">
                <h4 className={`text-sm font-bold uppercase tracking-wide ${tone}`}>{label}</h4>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                  {scenario.probability} probability
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-3">
                <div className={`text-3xl font-black tabular-nums ${tone}`}>
                  {formatTargetCurrency(scenario.priceTarget)}
                </div>
                <div className="text-sm font-bold tabular-nums text-slate-500">{scenario.impliedUpside}</div>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">{scenario.note}</p>
              <ul className="mt-4 space-y-2">
                {scenario.assumptions.map((assumption) => (
                  <li key={assumption} className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700">
                    {assumption}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
      <div className="mt-5 rounded-lg bg-slate-50 p-4">
        <div className="mb-2 flex justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
          <span>{formatTargetCurrency(min)}</span>
          <span>Target range</span>
          <span>{formatTargetCurrency(max)}</span>
        </div>
        <div className="grid h-3 grid-cols-3 overflow-hidden rounded-full bg-slate-200">
          {ORDER.map(({ key, bar }) => (
            <div key={key} className={bar} />
          ))}
        </div>
      </div>
    </div>
  );
}
