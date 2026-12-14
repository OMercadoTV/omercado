const NAMED: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  laquo: "«",
  raquo: "»",
  "#39": "'",
};

function safeCodePoint(code: number): string | null {
  if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return null;
  if (code <= 31 && code !== 9 && code !== 10 && code !== 13) return null;
  if (code >= 0xd800 && code <= 0xdfff) return null;
  return String.fromCodePoint(code);
}

export function decodeEntities(input: string): string {
  return input.replace(
    /&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]+);/g,
    (match, body: string) => {
      if (body.startsWith("#x") || body.startsWith("#X")) {
        return safeCodePoint(Number.parseInt(body.slice(2), 16)) ?? match;
      }
      if (body.startsWith("#")) {
        return safeCodePoint(Number.parseInt(body.slice(1), 10)) ?? match;
      }
      return NAMED[body] ?? match;
    },
  );
}

export function stripEmoji(input: string): string {
  return input
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[\uFE0F\u200D]/g, "");
}

function stripTags(input: string): string {
  return input
    .replace(
      /<\s*(script|style|iframe|object)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
      " ",
    )
    .replace(/<[^>]+>/g, " ");
}

/** Texto plano. Tira HTML, entidades e pictogramas. Não interpreta o que sobrou como marcação. */
export function sanitizeText(input: string): string {
  let value = input.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  value = decodeEntities(decodeEntities(value));
  value = stripTags(value);
  value = decodeEntities(value);
  value = stripTags(value);
  value = stripEmoji(value);
  return value.replace(/\s+/g, " ").trim();
}

export function truncateText(input: string, max: number): string {
  const clean = input.trim();
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max + 1);
  const cut = slice.lastIndexOf(" ");
  const base = (cut > 40 ? slice.slice(0, cut) : clean.slice(0, max)).trim();
  return `${base}…`;
}

export function sanitizeUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed || trimmed.length > 2000) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}
