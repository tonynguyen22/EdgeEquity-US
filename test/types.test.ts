import { describe, it, expect } from "vitest";
import { stockFrontmatterSchema } from "@/lib/types";

const valid = {
  ticker: "GOOGL",
  name: "Alphabet Inc.",
  sector: "Communication Services",
  rating: "BUY",
  priceTarget: 240,
  currency: "USD",
  updated: "2026-06-08",
  oneLiner: "Search and AI compounder.",
  thesis: [{ why: "AI augments search", evidence: "Q1'26 rev +21.8%" }],
  earnings: {
    period: "Q1 CY2026",
    revenue: { label: "Revenue", actual: "$109.9B", estimate: "$107.2B", surprise: "2.5% beat" },
    eps: { label: "EPS (GAAP)", actual: "$5.11", estimate: "$2.67", surprise: "91.3% beat" },
    netIncome: { label: "Net income", actual: "$34.5B", note: "Margin expansion." },
    keyDetails: ["Search resilient", "Cloud accelerating", "Capex higher"],
  },
  metrics: [{ label: "Revenue (FY25)", value: "$402.8B" }],
  bull: ["Cloud margin inflection"],
  bear: ["Antitrust risk"],
  financials: {
    periods: ["FY2023", "FY2024", "FY2025", "Q1'26"],
    groups: [
      {
        group: "Income Statement",
        rows: [{ label: "Revenue", values: ["$307.4B", "$350.0B", "$402.8B", "$109.9B"] }],
      },
    ],
  },
  valuation: {
    method: "DCF + Comparables",
    currentPrice: 200,
    scenarios: {
      bull: {
        priceTarget: 280,
        probability: "25%",
        impliedUpside: "+40%",
        note: "AI beat",
        assumptions: ["Search grows HSD"],
      },
      base: {
        priceTarget: 240,
        probability: "50%",
        impliedUpside: "+20%",
        note: "Steady growth",
        assumptions: ["Ads grow MSD"],
      },
      bear: {
        priceTarget: 180,
        probability: "25%",
        impliedUpside: "-10%",
        note: "Search disruption",
        assumptions: ["Regulatory remedies"],
      },
    },
  },
  charts: [{ src: "revenue_trajectory.png", alt: "Revenue", section: "financials" }],
};

describe("stockFrontmatterSchema", () => {
  it("parses a valid frontmatter object", () => {
    const parsed = stockFrontmatterSchema.parse(valid);
    expect(parsed.ticker).toBe("GOOGL");
    expect(parsed.rating).toBe("BUY");
  });

  it("parses structured earnings, financials, and valuation assumptions", () => {
    const parsed = stockFrontmatterSchema.parse(valid);
    expect(parsed.earnings.revenue.actual).toBe("$109.9B");
    expect(parsed.financials.periods).toContain("FY2025");
    expect(parsed.valuation.scenarios.base.assumptions).toContain("Ads grow MSD");
  });

  it("rejects an invalid rating", () => {
    expect(() => stockFrontmatterSchema.parse({ ...valid, rating: "STRONG_BUY" })).toThrow();
  });

  it("requires a price target", () => {
    const { priceTarget, ...rest } = valid;
    void priceTarget;
    expect(() => stockFrontmatterSchema.parse(rest)).toThrow();
  });
});