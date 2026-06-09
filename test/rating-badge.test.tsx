import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { RatingBadge } from "@/components/RatingBadge";

describe("RatingBadge", () => {
  it("renders the rating text", () => {
    render(<RatingBadge rating="BUY" />);
    expect(screen.getByText("BUY")).toBeInTheDocument();
  });

  it("uses emerald styling for BUY", () => {
    render(<RatingBadge rating="BUY" />);
    expect(screen.getByText("BUY").className).toContain("emerald");
  });

  it("uses rose styling for SELL", () => {
    render(<RatingBadge rating="SELL" />);
    expect(screen.getByText("SELL").className).toContain("rose");
  });
});
