import Link from "next/link";
import type { Rating } from "@/lib/types";
import { RatingBadge } from "@/components/RatingBadge";
import { formatCurrency, formatTargetCurrency, formatUpside } from "@/lib/format";

export type StockCardProps = {
  ticker: string;
  name: string;
  rating: Rating;
  oneLiner: string;
  upside: number | null;
  currentPrice?: number | null;
  priceTarget: number;
  currency?: string;
  logo?: string | null;
};

export function StockCard({
  ticker,
  name,
  rating,
  oneLiner,
  upside,
  currentPrice = null,
  priceTarget,
  currency = "USD",
  logo = null,
}: StockCardProps) {
  const positive = upside !== null && upside >= 0;
  return (
    <Link
      href={`/stocks/${ticker}`}
      className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="flex min-w-0 items-center gap-3">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logo}
              alt={`${name} logo`}
              className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-1"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-sm font-black text-slate-500">
              {ticker.slice(0, 1)}
            </div>
          )}
          <div className="min-w-0">
            <div className="truncate text-lg font-bold tracking-tight text-slate-900">{ticker}</div>
            <div className="truncate text-sm text-slate-500">{name}</div>
          </div>
        </div>
        <RatingBadge rating={rating} />
      </div>
      <p className="mt-3 text-sm text-slate-600">{oneLiner}</p>
      <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Current</div>
          <div className="mt-1 font-bold tabular-nums text-slate-900">
            {currentPrice === null ? "n/a" : formatCurrency(currentPrice, currency)}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Base</div>
          <div className="mt-1 font-bold tabular-nums text-slate-900">
            {formatTargetCurrency(priceTarget, currency)}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Upside</div>
          <div
            className={`mt-1 font-bold tabular-nums ${positive ? "text-emerald-600" : "text-rose-600"}`}
          >
            {formatUpside(upside)}
          </div>
        </div>
      </div>
    </Link>
  );
}
