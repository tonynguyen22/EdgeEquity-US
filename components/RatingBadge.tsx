import type { Rating } from "@/lib/types";

const STYLES: Record<Rating, string> = {
  BUY: "bg-emerald-100 text-emerald-700 ring-emerald-600/20",
  HOLD: "bg-amber-100 text-amber-700 ring-amber-600/20",
  SELL: "bg-rose-100 text-rose-700 ring-rose-600/20",
};

export function RatingBadge({ rating }: { rating: Rating }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ring-1 ring-inset ${STYLES[rating]}`}
    >
      {rating}
    </span>
  );
}
