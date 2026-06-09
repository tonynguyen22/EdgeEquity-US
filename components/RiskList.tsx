export function RiskList({ risks }: { risks: string[] }) {
  return (
    <ul className="space-y-2 text-sm text-slate-700">
      {risks.map((r, i) => (
        <li key={i} className="flex gap-2">
          <span className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-rose-400" />
          <span>{r}</span>
        </li>
      ))}
    </ul>
  );
}
