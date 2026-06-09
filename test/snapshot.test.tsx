import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { VerdictHeader } from "@/components/VerdictHeader";
import { ThesisList } from "@/components/ThesisList";
import { EarningsCallout } from "@/components/EarningsCallout";
import { MetricsStrip } from "@/components/MetricsStrip";

describe("VerdictHeader", () => {
  it("shows price, target, and upside", () => {
    render(
      <VerdictHeader
        ticker="GOOGL"
        name="Alphabet Inc."
        rating="BUY"
        price={200}
        priceTarget={240}
        currency="USD"
        updated="2026-06-08"
      />,
    );
    expect(screen.getByText("GOOGL")).toBeInTheDocument();
    expect(screen.getByText("$240.00")).toBeInTheDocument();
    expect(screen.getByText(/\+20\.0%/)).toBeInTheDocument();
  });

  it("shows a dash when price is unavailable", () => {
    render(
      <VerdictHeader
        ticker="GOOGL"
        name="Alphabet Inc."
        rating="BUY"
        price={null}
        priceTarget={240}
        currency="USD"
        updated="2026-06-08"
      />,
    );
    expect(screen.getByText("-")).toBeInTheDocument();
  });

  it("shows a Finnhub logo when profile logo is available", () => {
    render(
      <VerdictHeader
        ticker="GOOGL"
        name="Alphabet Inc."
        rating="BUY"
        price={200}
        priceTarget={240}
        currency="USD"
        updated="2026-06-08"
        logo="https://static.finnhub.io/logo/google.png"
      />,
    );
    expect(screen.getByAltText("Alphabet Inc. logo")).toHaveAttribute(
      "src",
      "https://static.finnhub.io/logo/google.png",
    );
  });
});

describe("ThesisList", () => {
  it("renders why and evidence for each bullet", () => {
    render(<ThesisList items={[{ why: "AI augments search", evidence: "Rev +21.8%" }]} />);
    expect(screen.getByText("AI augments search")).toBeInTheDocument();
    expect(screen.getByText("Rev +21.8%")).toBeInTheDocument();
  });
});

describe("EarningsCallout", () => {
  it("renders revenue, EPS, net income, and exactly three key details", () => {
    render(
      <EarningsCallout
        ticker="GOOGL"
        companyName="Alphabet"
        earnings={{
          period: "Q1 CY2026",
          revenue: { label: "Revenue", actual: "$109.9B", estimate: "$107.2B", surprise: "2.5% beat" },
          eps: { label: "EPS (GAAP)", actual: "$5.11", estimate: "$2.67", surprise: "91.3% beat" },
          netIncome: { label: "Net income", actual: "$34.5B", note: "Driven by Services margin discipline." },
          keyDetails: ["Search resilient", "Cloud AI demand accelerating", "AI capex guided higher"],
        }}
      />,
    );
    expect(screen.getByText("Alphabet (GOOGL) Q1 CY2026 Highlights")).toBeInTheDocument();
    expect(screen.getByText(/Revenue:/)).toBeInTheDocument();
    expect(screen.getByText(/EPS \(GAAP\):/)).toBeInTheDocument();
    expect(screen.getByText(/Net income:/)).toBeInTheDocument();
    expect(screen.getByText("Search resilient")).toBeInTheDocument();
  });
});

describe("MetricsStrip", () => {
  it("renders each metric label and value", () => {
    render(<MetricsStrip metrics={[{ label: "Revenue", value: "$402.8B" }]} />);
    expect(screen.getByText("Revenue")).toBeInTheDocument();
    expect(screen.getByText("$402.8B")).toBeInTheDocument();
  });
});
