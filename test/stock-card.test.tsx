import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StockCard } from "@/components/StockCard";

describe("StockCard", () => {
  const props = {
    ticker: "GOOGL",
    name: "Alphabet Inc.",
    rating: "BUY" as const,
    oneLiner: "Search and AI compounder.",
    upside: 0.23,
    currentPrice: 200,
    priceTarget: 240,
    logo: "https://static.finnhub.io/logo/google.png",
  };

  it("renders ticker, name, and one-liner", () => {
    render(<StockCard {...props} />);
    expect(screen.getByText("GOOGL")).toBeInTheDocument();
    expect(screen.getByText("Alphabet Inc.")).toBeInTheDocument();
    expect(screen.getByText("Search and AI compounder.")).toBeInTheDocument();
  });

  it("shows formatted upside", () => {
    render(<StockCard {...props} />);
    expect(screen.getByText("+23.0%")).toBeInTheDocument();
  });

  it("shows logo, current price, and base target", () => {
    render(<StockCard {...props} />);
    expect(screen.getByAltText("Alphabet Inc. logo")).toHaveAttribute("src", props.logo);
    expect(screen.getByText("Current")).toBeInTheDocument();
    expect(screen.getByText("$200")).toBeInTheDocument();
    expect(screen.getByText("Base")).toBeInTheDocument();
    expect(screen.getByText("$240.00")).toBeInTheDocument();
  });

  it("links to the stock detail page", () => {
    render(<StockCard {...props} />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/stocks/GOOGL");
  });
});
