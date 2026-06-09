import { z } from "zod";

export const ratingSchema = z.enum(["BUY", "HOLD", "SELL"]);
export type Rating = z.infer<typeof ratingSchema>;

const thesisItemSchema = z.object({ why: z.string(), evidence: z.string() });
const earningsMetricSchema = z.object({
  label: z.string(),
  actual: z.string(),
  estimate: z.string().optional(),
  surprise: z.string().optional(),
  note: z.string().optional(),
});
const earningsSchema = z.object({
  period: z.string(),
  revenue: earningsMetricSchema,
  eps: earningsMetricSchema,
  netIncome: earningsMetricSchema,
  keyDetails: z.array(z.string()).length(3),
});
const metricSchema = z.object({ label: z.string(), value: z.string() });
const financialRowSchema = z.object({
  label: z.string(),
  values: z.array(z.string()).min(1),
  note: z.string().optional(),
});
const financialGroupSchema = z.object({
  group: z.string(),
  rows: z.array(financialRowSchema).min(1),
});
const financialsSchema = z.object({
  periods: z.array(z.string()).min(2),
  groups: z.array(financialGroupSchema).min(1),
});
const scenarioSchema = z.object({
  priceTarget: z.number(),
  probability: z.string(),
  impliedUpside: z.string(),
  note: z.string(),
  assumptions: z.array(z.string()).min(1).max(4),
});
const valuationSchema = z.object({
  method: z.string(),
  currentPrice: z.number().optional(),
  scenarios: z.object({
    bull: scenarioSchema,
    base: scenarioSchema,
    bear: scenarioSchema,
  }),
});
const chartSchema = z.object({
  src: z.string(),
  alt: z.string(),
  section: z.string(),
});

export const stockFrontmatterSchema = z.object({
  ticker: z.string(),
  name: z.string(),
  sector: z.string(),
  rating: ratingSchema,
  priceTarget: z.number(),
  currency: z.string().default("USD"),
  // YAML parses bare dates (2026-06-08) into Date objects; coerce to an ISO date string.
  updated: z.preprocess(
    (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
    z.string(),
  ),
  oneLiner: z.string(),
  thesis: z.array(thesisItemSchema).min(1).max(4),
  earnings: earningsSchema,
  metrics: z.array(metricSchema).min(1),
  bull: z.array(z.string()).min(1),
  bear: z.array(z.string()).min(1),
  financials: financialsSchema,
  valuation: valuationSchema,
  charts: z.array(chartSchema).default([]),
});

export type StockFrontmatter = z.infer<typeof stockFrontmatterSchema>;

export type Quote = {
  current: number | null;
  source: "finnhub" | "unavailable";
};

export type CompanyProfile = {
  logo: string | null;
  name: string | null;
  weburl: string | null;
  source: "finnhub" | "unavailable";
};

export type Stock = {
  frontmatter: StockFrontmatter;
  body: string;
};