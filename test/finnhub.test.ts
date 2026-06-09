import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getCompanyProfile, getQuote } from "@/lib/finnhub";

describe("getQuote", () => {
  beforeEach(() => {
    process.env.FINNHUB_API_KEY = "test-key";
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns current price on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ c: 195.2 }),
      }),
    );
    const quote = await getQuote("GOOGL");
    expect(quote).toEqual({ current: 195.2, source: "finnhub" });
  });

  it("returns unavailable when fetch fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    const quote = await getQuote("GOOGL");
    expect(quote).toEqual({ current: null, source: "unavailable" });
  });

  it("returns unavailable when fetch throws", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network")));
    const quote = await getQuote("GOOGL");
    expect(quote.source).toBe("unavailable");
  });

  it("returns unavailable when price is zero/missing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ c: 0 }) }));
    const quote = await getQuote("GOOGL");
    expect(quote).toEqual({ current: null, source: "unavailable" });
  });
});

describe("getCompanyProfile", () => {
  beforeEach(() => {
    process.env.FINNHUB_API_KEY = "test-key";
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns company profile logo on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          logo: "https://static.finnhub.io/logo/google.png",
          name: "Alphabet Inc",
          weburl: "https://abc.xyz",
        }),
      }),
    );
    const profile = await getCompanyProfile("GOOGL");
    expect(profile).toEqual({
      logo: "https://static.finnhub.io/logo/google.png",
      name: "Alphabet Inc",
      weburl: "https://abc.xyz",
      source: "finnhub",
    });
  });

  it("returns unavailable company profile when fetch fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    const profile = await getCompanyProfile("GOOGL");
    expect(profile).toEqual({ logo: null, name: null, weburl: null, source: "unavailable" });
  });
});