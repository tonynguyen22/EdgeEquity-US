import { describe, it, expect } from "vitest";
import {
  formatCurrency,
  formatPercent,
  computeUpside,
  formatUpside,
  formatTargetCurrency,
} from "@/lib/format";

describe("formatCurrency", () => {
  it("formats whole-dollar USD prices without trailing cents", () => {
    expect(formatCurrency(240, "USD")).toBe("$240");
  });

  it("keeps cents only when needed", () => {
    expect(formatCurrency(145.42, "USD")).toBe("$145.42");
  });
});

describe("formatTargetCurrency", () => {
  it("formats price targets with cents", () => {
    expect(formatTargetCurrency(228, "USD")).toBe("$228.00");
  });
});

describe("formatPercent", () => {
  it("formats a signed percent", () => {
    expect(formatPercent(0.218)).toBe("+21.8%");
    expect(formatPercent(-0.05)).toBe("-5.0%");
  });
});

describe("computeUpside", () => {
  it("computes upside ratio from price and target", () => {
    expect(computeUpside(200, 240)).toBeCloseTo(0.2, 5);
  });
  it("returns null when price is missing", () => {
    expect(computeUpside(null, 240)).toBeNull();
  });
});

describe("formatUpside", () => {
  it("renders N/A when upside is null", () => {
    expect(formatUpside(null)).toBe("N/A");
  });
  it("renders a signed percent otherwise", () => {
    expect(formatUpside(0.2)).toBe("+20.0%");
  });
});


