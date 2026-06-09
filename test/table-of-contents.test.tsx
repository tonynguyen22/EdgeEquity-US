import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TableOfContents } from "@/components/TableOfContents";

describe("TableOfContents", () => {
  const headings = [
    { text: "Company Overview", slug: "company-overview" },
    { text: "Risk Overview", slug: "risk-overview" },
  ];

  it("renders a link per heading pointing to its anchor", () => {
    render(<TableOfContents headings={headings} />);
    const overview = screen.getByRole("link", { name: "Company Overview" });
    expect(overview).toHaveAttribute("href", "#company-overview");
    expect(screen.getByRole("link", { name: "Risk Overview" })).toHaveAttribute(
      "href",
      "#risk-overview",
    );
  });
});
