import type { NewsItem } from "../types/index.ts";

const RASTREAMENTO =
  /^(utm_|fbclid$|gclid$|mc_cid$|mc_eid$|ref$|source$|outputtype$)/i;

export function normalizeUrl(value: string): string {
  const url = new URL(value);
  url.hash = "";
  url.hostname = url.hostname.toLowerCase();
  url.protocol = url.protocol.toLowerCase();
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    url.pathname = url.pathname.replace(/\/+$/, "");
  }
  const kept = new URLSearchParams();
  const keys = [...new Set(url.searchParams.keys())]
    .filter((key) => !RASTREAMENTO.test(key))
    .sort();
  for (const key of keys) {
    for (const item of url.searchParams.getAll(key).sort()) {
      kept.append(key, item);
    }
  }
  url.search = kept.size > 0 ? `?${kept.toString()}` : "";
  return url.toString();
}

export function normalizeTitle(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Uma URL ou o mesmo título (a partir de 24 caracteres) conta como a mesma manchete. Fica a mais nova. */
export function dedupeNews(items: NewsItem[]): NewsItem[] {
  const sorted = [...items].sort((a, b) =>
    b.publicadoEm.localeCompare(a.publicadoEm),
  );
  const urls = new Set<string>();
  const titles = new Set<string>();
  const kept: NewsItem[] = [];
  for (const item of sorted) {
    let urlKey = item.url;
    try {
      urlKey = normalizeUrl(item.url);
    } catch {
      urlKey = item.url.trim().toLowerCase();
    }
    const titleKey = normalizeTitle(item.titulo);
    if (urls.has(urlKey)) continue;
    if (titleKey.length >= 24 && titles.has(titleKey)) continue;
    urls.add(urlKey);
    if (titleKey.length >= 24) titles.add(titleKey);
    kept.push(item);
  }
  return kept;
}

export interface SourceRun {
  id: string;
  ok: boolean;
}

/**
 * Fonte que falhou nesta rodada mantém os itens anteriores.
 * Fonte que não entrou na rodada também permanece.
 */
export function mergeNewsBySource(
  previous: NewsItem[],
  incoming: NewsItem[],
  runs: SourceRun[],
): NewsItem[] {
  const touched = new Set(runs.map((run) => run.id));
  const failed = new Set(runs.filter((run) => !run.ok).map((run) => run.id));
  const keptPrevious = previous.filter(
    (item) => !touched.has(item.fonteId) || failed.has(item.fonteId),
  );
  return dedupeNews([...incoming, ...keptPrevious]);
}
