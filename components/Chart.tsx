/* eslint-disable @next/next/no-img-element */
export function Chart({ ticker, src, alt }: { ticker: string; src: string; alt: string }) {
  return (
    <figure className="my-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <img src={`/charts/${ticker}/${src}`} alt={alt} className="w-full" loading="lazy" />
      <figcaption className="px-4 py-2 text-xs text-slate-400">{alt}</figcaption>
    </figure>
  );
}
