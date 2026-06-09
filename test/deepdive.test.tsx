import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BullBear } from "@/components/BullBear";
import { FinancialsTable } from "@/components/FinancialsTable";
import { ValuationScenarios } from "@/components/ValuationScenarios";
import { Chart } from "@/components/Chart";

describe("BullBear", () => {
  it("renders bull and bear points", () => {
    render(<BullBear bull={["Cloud upside"]} bear={["Antitrust risk"]} />);
    expect(screen.getByText("Cloud upside")).toBeInTheDocument();
    expect(screen.getByText("Antitrust risk")).toBeInTheDocument();
  });

  it("numbers points inside each case box", () => {
    render(<BullBear bull={["First bull", "Second bull"]} bear={["First bear"]} />);
    expect(screen.getAllByText("1").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("2")).toBeInTheDocument();
  });
});

describe("FinancialsTable", () => {
  it("renders periods, groups, labels, and values", () => {
    render(
      <FinancialsTable
        financials={{
          periods: ["FY2024", "FY2025"],
          groups: [{ group: "Growth", rows: [{ label: "Revenue", values: ["$350.0B", "$402.8B"] }] }],
        }}
      />,
    );
    expect(screen.getByText("FY2025")).toBeInTheDocument();
    expect(screen.getByText("Growth")).toBeInTheDocument();
    expect(screen.getByText("Revenue")).toBeInTheDocument();
    expect(screen.getByText("$402.8B")).toBeInTheDocument();
  });
});

describe("ValuationScenarios", () => {
  it("renders bull/base/bear targets", () => {
    render(
      <ValuationScenarios
        valuation={{
          method: "DCF + Comparables",
          currentPrice: 200,
          scenarios: {
            bull: { priceTarget: 280, probability: "25%", impliedUpside: "+40%", note: "AI beat", assumptions: ["Search grows"] },
            base: { priceTarget: 240, probability: "50%", impliedUpside: "+20%", note: "Steady", assumptions: ["Ads grow"] },
            bear: { priceTarget: 180, probability: "25%", impliedUpside: "-10%", note: "Disruption", assumptions: ["Regulatory remedies"] },
          },
        }}
      />,
    );
    expect(screen.getAllByText("$280.00").length).toBeGreaterThan(0);
    expect(screen.getByText("$240.00")).toBeInTheDocument();
    expect(screen.getAllByText("$180.00").length).toBeGreaterThan(0);
  });
});

describe("Chart", () => {
  it("renders an image with src and alt", () => {
    render(<Chart ticker="GOOGL" src="revenue_trajectory.png" alt="Revenue trajectory" />);
    const img = screen.getByAltText("Revenue trajectory") as HTMLImageElement;
    expect(img.getAttribute("src")).toContain("/charts/GOOGL/revenue_trajectory.png");
  });
});
