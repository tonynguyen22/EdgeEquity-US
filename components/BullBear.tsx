export function BullBear({ bull, bear }: { bull: string[]; bear: string[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
        <h3 className="mb-3 text-sm font-semibold text-emerald-700">Bull case</h3>
        <ul className="space-y-3 text-sm text-slate-700">
          {bull.map((b, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                {i + 1}
              </span>
              <span className="pt-0.5 leading-6">{b}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-5">
        <h3 className="mb-3 text-sm font-semibold text-rose-700">Bear case</h3>
        <ul className="space-y-3 text-sm text-slate-700">
          {bear.map((b, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-rose-100 text-xs font-bold text-rose-700 ring-1 ring-rose-200">
                {i + 1}
              </span>
              <span className="pt-0.5 leading-6">{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
