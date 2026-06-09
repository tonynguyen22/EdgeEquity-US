import { notFound } from "next/navigation";
import { getAllTickers, getStockByTicker } from "@/lib/content";
import { getCompanyProfile, getQuote } from "@/lib/finnhub";
import { extractHeadings } from "@/lib/toc";
import { VerdictHeader } from "@/components/VerdictHeader";
import { ThesisList } from "@/components/ThesisList";
import { EarningsCallout } from "@/components/EarningsCallout";
import { MetricsStrip } from "@/components/MetricsStrip";
import { BullBear } from "@/components/BullBear";
import { FinancialsTable } from "@/components/FinancialsTable";
import { ValuationScenarios } from "@/components/ValuationScenarios";
import { TableOfContents } from "@/components/TableOfContents";
import { MdxBody } from "@/components/MdxBody";

export const revalidate = 300;

export function generateStaticParams() {
  return getAllTickers()
    .filter((t) => t !== "TEST")
    .map((ticker) => ({ ticker }));
}

export default async function StockPage({
  params,
}: {
  params: Promise<{ ticker: string }>;
}) {
  const { ticker } = await params;
  const stock = getStockByTicker(ticker.toUpperCase());
  if (!stock) notFound();

  const fm = stock.frontmatter;
  const [quote, profile] = await Promise.all([getQuote(fm.ticker), getCompanyProfile(fm.ticker)]);
  const headings = extractHeadings(stock.body);

  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_200px] xl:gap-8">
      <article className="min-w-0 space-y-8">
        <VerdictHeader
          ticker={fm.ticker}
          name={fm.name}
          rating={fm.rating}
          price={quote.current}
          priceTarget={fm.priceTarget}
          currency={fm.currency}
          updated={fm.updated}
          logo={profile.logo}
        />

        <section>
          <h2 className="mb-4 text-xl font-bold text-slate-900">Investment Thesis</h2>
          <ThesisList items={fm.thesis} />
          <div className="mt-6">
            <EarningsCallout ticker={fm.ticker} companyName={fm.name.replace(/ Inc\.$/, "")} earnings={fm.earnings} />
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-xl font-bold text-slate-900">Key metrics</h2>
          <MetricsStrip metrics={fm.metrics} />
        </section>

        <section>
          <h2 className="mb-4 text-xl font-bold text-slate-900">Bull vs. bear</h2>
          <BullBear bull={fm.bull} bear={fm.bear} />
        </section>

        <section className="border-t border-slate-200 pt-6">
          <MdxBody source={stock.body} ticker={fm.ticker} />
        </section>

        <section id="financials" className="scroll-mt-8 border-t border-slate-200 pt-6">
          <h2 className="mb-4 text-2xl font-bold text-slate-900">Financials</h2>
          <FinancialsTable financials={fm.financials} />
        </section>

        <section id="valuation" className="scroll-mt-8 border-t border-slate-200 pt-6">
          <h2 className="mb-4 text-2xl font-bold text-slate-900">Valuation</h2>
          <ValuationScenarios valuation={fm.valuation} />
        </section>
      </article>

      <aside>
        <TableOfContents
          headings={[
            ...headings,
            { text: "Financials", slug: "financials" },
            { text: "Valuation", slug: "valuation" },
          ]}
        />
      </aside>
    </div>
  );
}
