import { getAllStocks } from "@/lib/content";
import { getCompanyProfile, getQuote } from "@/lib/finnhub";
import { computeUpside } from "@/lib/format";
import { StockCard } from "@/components/StockCard";

export const revalidate = 300;

export default async function HomePage() {
  const stocks = getAllStocks().filter((s) => s.frontmatter.ticker !== "TEST");

  const cards = await Promise.all(
    stocks.map(async (s) => {
      const [quote, profile] = await Promise.all([
        getQuote(s.frontmatter.ticker),
        getCompanyProfile(s.frontmatter.ticker),
      ]);
      return {
        ticker: s.frontmatter.ticker,
        name: s.frontmatter.name,
        rating: s.frontmatter.rating,
        oneLiner: s.frontmatter.oneLiner,
        currentPrice: quote.current,
        priceTarget: s.frontmatter.priceTarget,
        currency: s.frontmatter.currency,
        upside: computeUpside(quote.current, s.frontmatter.priceTarget),
        logo: profile.logo,
      };
    }),
  );

  return (
    <div>
      <section className="mb-12">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Equity research, distilled.
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Hand-picked stock ideas with a clear verdict, the thesis in plain English, and the
          numbers that matter, readable in minutes, not hours.
        </p>
      </section>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <StockCard key={c.ticker} {...c} />
        ))}
      </section>
    </div>
  );
}


