import {
  type NewsSource,
  newsCollection,
} from "../config/news-sources.config.ts";
import type { FonteColeta, NewsItem, NewsSnapshot } from "../types/index.ts";
import { classify, isUrgent } from "../utils/classify.ts";
import { mergeNewsBySource, type SourceRun } from "../utils/dedupe.ts";
import { shortHash } from "../utils/hash.ts";
import { parseFeed } from "../utils/rss.ts";
import { sanitizeText, sanitizeUrl, truncateText } from "../utils/sanitize.ts";
import { formatBrasilia, parseFeedDate } from "../utils/timezone.ts";

export interface IngestResult {
  itens: NewsItem[];
  ok: boolean;
  erro: string | null;
}

export async function ingestFeedXml(
  xml: string,
  source: NewsSource,
  collectedAt: Date,
  limit: number = newsCollection.maxItensPorFonte,
): Promise<IngestResult> {
  try {
    const rawItems = parseFeed(xml, limit);
    const itens: NewsItem[] = [];
    const coletadoEm = formatBrasilia(collectedAt).iso;
    for (const raw of rawItems) {
      const url = sanitizeUrl(raw.link);
      const titulo = sanitizeText(raw.title);
      if (!url || titulo.length < 8) continue;
      const publicado = parseFeedDate(raw.pubDate ?? "", source.fusoSemZona);
      if (!publicado) continue;
      const idadeMs = collectedAt.getTime() - publicado.getTime();
      if (idadeMs < -newsCollection.futuroToleradoHoras * 3600 * 1000) continue;
      if (idadeMs > newsCollection.maxIdadeDias * 24 * 3600 * 1000) continue;
      const tags = raw.categories
        .map((tag) => sanitizeText(tag))
        .filter((tag) => tag.length > 1 && tag.length < 40)
        .slice(0, 4);
      const categoria = classify(titulo, tags, source);
      if (!categoria) continue;
      let resumo: string | null = null;
      if (source.permitirResumo && !source.paywall && raw.summary) {
        const texto = truncateText(sanitizeText(raw.summary), 220);
        if (texto.length >= 40 && texto !== titulo) resumo = texto;
      }
      itens.push({
        id: await shortHash(url),
        titulo,
        resumo,
        fonte: source.nome,
        fonteId: source.id,
        url,
        publicadoEm: formatBrasilia(publicado).iso,
        coletadoEm,
        categoria,
        tags,
        urgente: isUrgent(titulo),
      });
    }
    if (itens.length === 0)
      return { itens: [], ok: false, erro: "nenhum item válido" };
    return { itens, ok: true, erro: null };
  } catch (error) {
    return {
      itens: [],
      ok: false,
      erro: error instanceof Error ? error.message : "falha ao ler o feed",
    };
  }
}

export function montarSnapshot(
  previous: NewsSnapshot | null,
  incoming: NewsItem[],
  runs: { source: NewsSource; result: IngestResult }[],
  collectedAt: Date,
  cursor: number,
): NewsSnapshot {
  const fonteRuns: SourceRun[] = runs.map((run) => ({
    id: run.source.id,
    ok: run.result.ok,
  }));
  const falhasSeguidas = { ...(previous?.falhasSeguidas ?? {}) };
  const pausaAteCiclo = { ...(previous?.pausaAteCiclo ?? {}) };
  const ciclo = (previous?.ciclo ?? 0) + 1;
  const fontes: FonteColeta[] = [];
  for (const run of runs) {
    const id = run.source.id;
    if (run.result.ok) {
      falhasSeguidas[id] = 0;
      delete pausaAteCiclo[id];
    } else {
      falhasSeguidas[id] = (falhasSeguidas[id] ?? 0) + 1;
      if (falhasSeguidas[id] >= newsCollection.falhasParaPausa) {
        pausaAteCiclo[id] = ciclo + newsCollection.ciclosDePausa;
      }
    }
    fontes.push({
      id,
      nome: run.source.nome,
      status:
        pausaAteCiclo[id] && !run.result.ok
          ? "pausa"
          : run.result.ok
            ? "ok"
            : "falha",
      itens: run.result.itens.length,
      erro: run.result.erro,
      coletadoEm: formatBrasilia(collectedAt).iso,
    });
  }
  const merged = mergeNewsBySource(previous?.itens ?? [], incoming, fonteRuns);
  const itens = merged.slice(0, newsCollection.maxTotal);
  const anteriores = previous?.fontes ?? [];
  const porId = new Map<string, FonteColeta>();
  for (const fonte of anteriores) porId.set(fonte.id, fonte);
  for (const fonte of fontes) porId.set(fonte.id, fonte);
  return {
    geradoEm: formatBrasilia(collectedAt).iso,
    fuso: "America/Sao_Paulo",
    aviso:
      "Manchetes de terceiros: só título, fonte e link. O texto integral fica no veículo original. Um feed que falha mantém a última coleta válida.",
    itens,
    fontes: [...porId.values()],
    cursor,
    falhasSeguidas,
    pausaAteCiclo,
    ciclo,
  };
}

export function fonteEmPausa(
  snapshot: NewsSnapshot | null,
  sourceId: string,
  cicloAtual: number,
): boolean {
  const ate = snapshot?.pausaAteCiclo[sourceId];
  return typeof ate === "number" && cicloAtual < ate;
}
