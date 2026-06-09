import { describe, it, expect } from "vitest";
import { getAllStocks, getStockByTicker, getAllTickers } from "@/lib/content";

describe("content layer", () => {
  it("lists tickers including the TEST fixture", () => {
    expect(getAllTickers()).toContain("TEST");
  });

  it("loads and validates a stock by ticker", () => {
    const stock = getStockByTicker("TEST");
    expect(stock).not.toBeNull();
    expect(stock!.frontmatter.name).toBe("Test Corp.");
    expect(stock!.frontmatter.rating).toBe("HOLD");
    expect(stock!.body).toContain("Company Overview");
  });

  it("loads the VST stock page", () => {
    const stock = getStockByTicker("VST");
    expect(stock).not.toBeNull();
    expect(stock!.frontmatter.name).toBe("Vistra Corp.");
    expect(stock!.frontmatter.earnings.keyDetails).toHaveLength(3);
    expect(stock!.frontmatter.thesis[0].why).toContain("scarce firm power");
    expect(stock!.frontmatter.thesis[1].why).toContain("Management guidance");
    expect(stock!.frontmatter.thesis[2].why).toContain("Earnings mix");
    expect(JSON.stringify(stock!.frontmatter.financials)).not.toContain("n/a");
    expect(JSON.stringify(stock!.frontmatter.financials)).not.toContain(String.fromCharCode(8212));
    expect(stock!.body).toContain("Company Overview");
  });

  it("returns null for an unknown ticker", () => {
    expect(getStockByTicker("NOPE")).toBeNull();
  });

  it("returns every stock with valid frontmatter", () => {
    const all = getAllStocks();
    expect(all.length).toBeGreaterThan(0);
    for (const s of all) expect(typeof s.frontmatter.ticker).toBe("string");
  });
});


