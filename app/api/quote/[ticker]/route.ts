import { NextResponse } from "next/server";
import { getQuote } from "@/lib/finnhub";

export const revalidate = 300;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ ticker: string }> },
) {
  const { ticker } = await params;
  const quote = await getQuote(ticker.toUpperCase());
  return NextResponse.json(quote);
}
