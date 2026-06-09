import { describe, it, expect } from "vitest";
import { extractHeadings, slugify } from "@/lib/toc";

const body = `
## Company Overview

text

## Competitive Edge

more text

### A sub heading

## Risk Overview
`;

describe("slugify", () => {
  it("creates url-safe anchors", () => {
    expect(slugify("Market Opportunity (TAM)")).toBe("market-opportunity-tam");
  });
});

describe("extractHeadings", () => {
  it("extracts only level-2 headings in order", () => {
    const headings = extractHeadings(body);
    expect(headings).toEqual([
      { text: "Company Overview", slug: "company-overview" },
      { text: "Competitive Edge", slug: "competitive-edge" },
      { text: "Risk Overview", slug: "risk-overview" },
    ]);
  });
});
