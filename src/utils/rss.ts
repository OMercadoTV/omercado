export interface RawFeedItem {
  title: string;
  link: string;
  pubDate: string | null;
  summary: string | null;
  categories: string[];
}

function stripCdata(value: string): string {
  const match = value.match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
  return match ? (match[1] ?? "") : value;
}

function tagValue(block: string, tag: string): string | null {
  const pattern = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, "i");
  const match = block.match(pattern);
  if (!match?.[1]) return null;
  return stripCdata(match[1]).trim();
}

function atomHref(block: string): string | null {
  const tags = block.match(/<link\b[^>]*\/?>/gi) ?? [];
  let fallback: string | null = null;
  for (const tag of tags) {
    const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1];
    if (!href) continue;
    const rel = tag.match(/\brel=["']([^"']+)["']/i)?.[1];
    if (!rel || rel === "alternate") return href;
    fallback ??= href;
  }
  return fallback;
}

function extractBlocks(xml: string, limit: number): string[] {
  const lower = xml.toLowerCase();
  const startTag = lower.includes("<item")
    ? "<item"
    : lower.includes("<entry")
      ? "<entry"
      : "";
  if (!startTag) return [];
  const endTag = startTag === "<item" ? "</item>" : "</entry>";
  const blocks: string[] = [];
  let from = 0;
  while (blocks.length < limit) {
    const start = lower.indexOf(startTag, from);
    if (start < 0) break;
    const end = lower.indexOf(endTag, start);
    if (end < 0) break;
    blocks.push(xml.slice(start, end + endTag.length));
    from = end + endTag.length;
  }
  return blocks;
}

/** Lê RSS 2.0 ou Atom e para no limite. Não baixa a matéria. */
export function parseFeed(xml: string, limit = 8): RawFeedItem[] {
  const clean = xml.replace(/<!--[\s\S]*?-->/g, "");
  return extractBlocks(clean, limit).map((block) => {
    const title = tagValue(block, "title") ?? "";
    const link =
      tagValue(block, "link") ||
      atomHref(block) ||
      tagValue(block, "guid") ||
      "";
    const pubDate =
      tagValue(block, "pubDate") ||
      tagValue(block, "dc:date") ||
      tagValue(block, "published") ||
      tagValue(block, "updated");
    const summary =
      tagValue(block, "description") || tagValue(block, "summary");
    const categories = [
      ...block.matchAll(/<category\b[^>]*>([\s\S]*?)<\/category>/gi),
    ].map((match) => stripCdata(match[1] ?? "").trim());
    return { title, link, pubDate, summary, categories };
  });
}
