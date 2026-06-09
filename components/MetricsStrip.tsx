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
