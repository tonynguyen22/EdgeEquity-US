import type { CompanyProfile, Quote } from "@/lib/types";

const QUOTE_BASE = "https://finnhub.io/api/v1/quote";
const PROFILE_BASE = "https://finnhub.io/api/v1/stock/profile2";
const UNAVAILABLE_PROFILE: CompanyProfile = {
  logo: null,
  name: null,
  weburl: null,
  source: "unavailable",
};

export async function getQuote(ticker: string): Promise<Quote> {
  const key = process.env.FINNHUB_API_KEY;
  if (!key) return { current: null, source: "unavailable" };
  try {
    const res = await fetch(`${QUOTE_BASE}?symbol=${encodeURIComponent(ticker)}&token=${key}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return { current: null, source: "unavailable" };
    const data = (await res.json()) as { c?: number };
    if (!data.c || data.c <= 0) return { current: null, source: "unavailable" };
    return { current: data.c, source: "finnhub" };
  } catch {
    return { current: null, source: "unavailable" };
  }
}

export async function getCompanyProfile(ticker: string): Promise<CompanyProfile> {
  const key = process.env.FINNHUB_API_KEY;
  if (!key) return UNAVAILABLE_PROFILE;
  try {
    const res = await fetch(`${PROFILE_BASE}?symbol=${encodeURIComponent(ticker)}&token=${key}`, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) return UNAVAILABLE_PROFILE;
    const data = (await res.json()) as { logo?: string; name?: string; weburl?: string };
    return {
      logo: data.logo || null,
      name: data.name || null,
      weburl: data.weburl || null,
      source: data.logo || data.name || data.weburl ? "finnhub" : "unavailable",
    };
  } catch {
    return UNAVAILABLE_PROFILE;
  }
}