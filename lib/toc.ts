export type Heading = { text: string; slug: string };

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[()]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function extractHeadings(body: string): Heading[] {
  const headings: Heading[] = [];
  for (const line of body.split("\n")) {
    const match = /^##\s+(.+?)\s*$/.exec(line);
    if (match) {
      const text = match[1].trim();
      headings.push({ text, slug: slugify(text) });
    }
  }
  return headings;
}
