import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { stockFrontmatterSchema, type Stock } from "@/lib/types";

const CONTENT_DIR = path.join(process.cwd(), "content", "stocks");

export function getAllTickers(): string[] {
  if (!fs.existsSync(CONTENT_DIR)) return [];
  return fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""));
}

export function getStockByTicker(ticker: string): Stock | null {
  const filePath = path.join(CONTENT_DIR, `${ticker}.mdx`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const frontmatter = stockFrontmatterSchema.parse(data);
  return { frontmatter, body: content };
}

export function getAllStocks(): Stock[] {
  return getAllTickers()
    .map((t) => getStockByTicker(t))
    .filter((s): s is Stock => s !== null);
}
