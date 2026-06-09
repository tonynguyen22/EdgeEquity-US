import type { Heading } from "@/lib/toc";

export function TableOfContents({ headings }: { headings: Heading[] }) {
  if (headings.length === 0) return null;
  return (
    <nav className="sticky top-8 hidden lg:block">
      <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
        On this page
      </div>
      <ul className="space-y-2 border-l border-slate-200 text-sm">
        {headings.map((h) => (
          <li key={h.slug}>
            <a
              href={`#${h.slug}`}
              className="-ml-px block border-l border-transparent pl-4 text-slate-500 hover:border-emerald-500 hover:text-slate-900"
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
