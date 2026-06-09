import type { StockFrontmatter } from "@/lib/types";

type Financials = StockFrontmatter["financials"];

export function FinancialsTable({ financials }: { financials: Financials }) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 bg-slate-950 px-5 py-4 text-white">
        <h3 className="text-lg font-bold">Detailed Financials</h3>
        <p className="text-sm text-slate-300">Actuals, estimates, and operating KPIs by period</p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="sticky left-0 bg-slate-50 px-5 py-3 text-left font-semibold">Metric</th>
              {financials.periods.map((period) => (
                <th key={period} className="min-w-28 px-5 py-3 text-right font-semibold">
                  {period}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {financials.groups.map((group) => (
              <FragmentGroup key={group.group} group={group} periods={financials.periods} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FragmentGroup({
  group,
  periods,
}: {
  group: Financials["groups"][number];
  periods: string[];
}) {
  return (
    <>
      <tr className="bg-slate-100/70">
        <td
          className="sticky left-0 bg-slate-100/70 px-5 py-3 text-sm font-bold text-slate-900"
          colSpan={periods.length + 1}
        >
          {group.group}
        </td>
      </tr>
      {group.rows.map((row) => (
        <tr key={`${group.group}-${row.label}`} className="border-t border-slate-100">
          <td className="sticky left-0 min-w-64 bg-white px-5 py-3 text-slate-700">
            <div className="font-semibold">{row.label}</div>
            {row.note ? <div className="mt-1 max-w-64 text-xs leading-5 text-slate-400">{row.note}</div> : null}
          </td>
          {row.values.map((value, index) => (
            <td
              key={`${row.label}-${periods[index] ?? index}`}
              className={`px-5 py-3 text-right font-semibold tabular-nums ${isEmptyValue(value) ? "text-slate-300" : "text-slate-900"}`}
            >
              {isEmptyValue(value) ? "N/A" : value}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

function isEmptyValue(value: string) {
  const normalized = value.trim().toLowerCase();
  return normalized === "n/a" || normalized === "na" || normalized === "-" || value.trim() === String.fromCharCode(8212);
}


