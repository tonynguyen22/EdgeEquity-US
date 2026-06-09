import { MDXRemote } from "next-mdx-remote/rsc";
import { slugify } from "@/lib/toc";
import { Chart } from "@/components/Chart";

function headingText(children: React.ReactNode): string {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(headingText).join("");
  return "";
}

export function MdxBody({ source, ticker }: { source: string; ticker: string }) {
  const components = {
    h2: (props: { children?: React.ReactNode }) => {
      const id = slugify(headingText(props.children));
      return (
        <h2
          id={id}
          className="mt-12 scroll-mt-8 border-l-4 border-slate-900 pl-4 text-2xl font-bold tracking-tight text-slate-950"
        >
          {props.children}
        </h2>
      );
    },
    h3: (props: { children?: React.ReactNode }) => {
      const text = headingText(props.children);
      const numbered = text.match(/^(\d+)\.\s+(.+)$/);
      if (!numbered) {
        return <h3 className="mt-7 text-lg font-semibold text-slate-900">{props.children}</h3>;
      }

      return (
        <h3 className="mt-7 flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-4 text-lg font-semibold text-slate-900 shadow-sm">
          <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
            {numbered[1]}
          </span>
          <span>{numbered[2]}</span>
        </h3>
      );
    },
    p: (props: { children?: React.ReactNode }) => (
      <p className="mt-4 rounded-lg border border-slate-200 bg-white p-5 text-base leading-8 text-slate-700 shadow-sm">
        {props.children}
      </p>
    ),
    ul: (props: { children?: React.ReactNode }) => (
      <ul className="mt-4 grid gap-2 text-base leading-7 text-slate-700">{props.children}</ul>
    ),
    li: (props: { children?: React.ReactNode }) => (
      <li className="rounded-md border border-slate-200 bg-white px-4 py-3 shadow-sm">{props.children}</li>
    ),
    Chart: (props: { src: string; alt: string }) => <Chart ticker={ticker} {...props} />,
  };
  return <MDXRemote source={source} components={components} />;
}
