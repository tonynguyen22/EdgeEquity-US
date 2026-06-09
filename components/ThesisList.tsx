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
