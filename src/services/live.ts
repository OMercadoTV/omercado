import type { ChannelConfig } from "../config/channels.config.ts";
import { liveFeedUrl } from "../config/channels.config.ts";
import type { LiveSnapshot } from "../types/index.ts";
import { parseFeed } from "../utils/rss.ts";
import { sanitizeText, sanitizeUrl } from "../utils/sanitize.ts";
import { formatBrasilia, parseFeedDate } from "../utils/timezone.ts";

export function videoIdDaUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
      return /^[\w-]{6,}$/.test(id) ? id : null;
    }
    if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      const query = parsed.searchParams.get("v");
      if (query && /^[\w-]{6,}$/.test(query)) return query;
      const path = parsed.pathname.match(
        /\/(?:embed|shorts|live|v)\/([\w-]{6,})/,
      );
      return path?.[1] ?? null;
    }
    return null;
  } catch {
    return null;
  }
}

function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase();
}

export function liveDoFeed(xml: string, agora: Date): LiveSnapshot {
  const base: LiveSnapshot = {
    geradoEm: formatBrasilia(agora).iso,
    canalId: "UCbtfOP488HF3TZtYUhJSXIw",
    videoId: null,
    titulo: null,
    publicadoEm: null,
    thumbnail: null,
    url: null,
    fonte: liveFeedUrl,
    status: "indisponivel",
    aoVivo: false,
    aviso: "O feed do canal não trouxe uma transmissão utilizável.",
  };
  const itens = parseFeed(xml, 5);
  for (const item of itens) {
    const url = sanitizeUrl(item.link);
    const videoId = url ? videoIdDaUrl(url) : null;
    const titulo = sanitizeText(item.title);
    if (!videoId || titulo.length < 3 || fold(titulo) === "o mercado tv")
      continue;
    const publicado = item.pubDate ? parseFeedDate(item.pubDate, "UTC") : null;
    const aoVivo = /\bao vivo\b|\blive\b/.test(fold(titulo));
    return {
      ...base,
      videoId,
      titulo,
      publicadoEm: publicado ? formatBrasilia(publicado).iso : null,
      thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      status: "ok",
      aoVivo,
      aviso: aoVivo
        ? null
        : "O item mais recente do feed não traz 'ao vivo' no título.",
    };
  }
  return base;
}

export interface Playback {
  videoId: string | null;
  titulo: string;
  aoVivo: boolean;
  usandoFallback: boolean;
  aviso: string | null;
}

export function resolverCanal(
  canal: ChannelConfig,
  live: LiveSnapshot,
): Playback {
  if (!canal.habilitado) {
    return {
      videoId: null,
      titulo: canal.nome,
      aoVivo: false,
      usandoFallback: false,
      aviso: "Canal desabilitado.",
    };
  }
  const tituloLive = fold(live.titulo ?? "");
  const casa =
    !canal.tituloContem ||
    canal.tituloContem.length === 0 ||
    canal.tituloContem.some((trecho) => tituloLive.includes(fold(trecho)));
  if (canal.usarLiveDetectada && live.status === "ok" && live.videoId && casa) {
    return {
      videoId: live.videoId,
      titulo: live.titulo || canal.nome,
      aoVivo: live.aoVivo,
      usandoFallback: false,
      aviso: live.aviso,
    };
  }
  const fallback =
    canal.videoIdFallback ||
    (canal.videoUrl ? videoIdDaUrl(canal.videoUrl) : null);
  if (fallback) {
    return {
      videoId: fallback,
      titulo: canal.descricao || canal.nome,
      aoVivo: false,
      usandoFallback: true,
      aviso:
        "Detecção ao vivo indisponível ou sem correspondência. Exibindo o último ID configurado, sem tratar como confirmação de que está no ar.",
    };
  }
  return {
    videoId: null,
    titulo: canal.nome,
    aoVivo: false,
    usandoFallback: false,
    aviso: "Transmissão indisponível.",
  };
}
