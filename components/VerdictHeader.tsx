import type { Rating } from "@/lib/types";
import { RatingBadge } from "@/components/RatingBadge";
import { formatCurrency, formatTargetCurrency, formatUpside, computeUpside } from "@/lib/format";

export type VerdictHeaderProps = {
  ticker: string;
  name: string;
  rating: Rating;
  price: number | null;
  priceTarget: number;
  currency: string;
  updated: string;
  logo?: string | null;
};

export function VerdictHeader(props: VerdictHeaderProps) {
  const { ticker, name, rating, price, priceTarget, currency, updated, logo } = props;
  const upside = computeUpside(price, priceTarget);
  const positive = upside !== null && upside >= 0;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logo}
              alt={`${name} logo`}
              className="h-14 w-14 rounded-xl border border-slate-200 bg-white object-contain p-2"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-lg font-bold text-slate-500">
              {ticker.slice(0, 1)}
            </div>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">{name}</h1>
              <RatingBadge rating={rating} />
            </div>
            <p className="mt-1 text-base font-semibold text-slate-500">{ticker}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-slate-400">Price to Target</div>
          <div className="text-lg font-semibold tabular-nums text-slate-900">
            <span>{price === null ? "-" : formatCurrency(price, currency)}</span>
            <span className="px-1 text-slate-400">to</span>
            <span>{formatTargetCurrency(priceTarget, currency)}</span>
          </div>
          <div
            className={`text-sm font-semibold tabular-nums ${positive ? "text-emerald-600" : "text-rose-600"}`}
          >
            {formatUpside(upside)} upside
          </div>
        </div>
      </div>
      <div className="mt-4 text-xs text-slate-400">Updated {updated}</div>
    </div>
  );
}
