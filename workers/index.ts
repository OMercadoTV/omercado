import {
  coletarCotacoes,
  coletarIndicadores,
  coletarLive,
  coletarLoteNoticias,
} from "../src/services/collect.ts";
import type {
  HomePayload,
  IndicatorsSnapshot,
  LiveSnapshot,
  NewsSnapshot,
  QuotesSnapshot,
} from "../src/types/index.ts";

export interface Env {
  ASSETS: Fetcher;
  OMERCADO_KV?: KVNamespace;
  DB?: D1Database;
}

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "public, max-age=30",
};

async function lerAsset<T>(env: Env, path: string): Promise<T | null> {
  const response = await env.ASSETS.fetch(
    new Request(`https://omercado.local${path}`),
  );
  if (!response.ok) return null;
  return (await response.json()) as T;
}

async function lerChave<T>(
  env: Env,
  chave: string,
  assetPath: string,
): Promise<T | null> {
  if (env.OMERCADO_KV) {
    const bruto = await env.OMERCADO_KV.get(chave);
    if (bruto) {
      try {
        return JSON.parse(bruto) as T;
      } catch {
        return lerAsset<T>(env, assetPath);
      }
    }
  }
  return lerAsset<T>(env, assetPath);
}

async function gravarSeMudou(
  env: Env,
  chave: string,
  valor: unknown,
): Promise<void> {
  if (!env.OMERCADO_KV) return;
  const proximo = JSON.stringify(valor);
  const atual = await env.OMERCADO_KV.get(chave);
  if (atual === proximo) return;
  await env.OMERCADO_KV.put(chave, proximo);
}

async function gravarHistorico(
  env: Env,
  noticias: NewsSnapshot,
): Promise<void> {
  const db = env.DB;
  if (!db) return;
  const statements = noticias.itens
    .slice(0, 40)
    .map((item) =>
      db
        .prepare(
          "INSERT OR IGNORE INTO noticias (id, titulo, fonte_id, url, publicado_em, coletado_em, categoria) VALUES (?, ?, ?, ?, ?, ?, ?)",
        )
        .bind(
          item.id,
          item.titulo,
          item.fonteId,
          item.url,
          item.publicadoEm,
          item.coletadoEm,
          item.categoria,
        ),
    );
  if (statements.length) await db.batch(statements);
}

async function responder(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);

  const armazenamento = caches as CacheStorage & { default?: Cache };
  const cache = armazenamento.default ?? (await caches.open("omercado"));
  const chaveCache = new Request(url.toString(), { method: "GET" });
  const emCache = await cache.match(chaveCache);
  if (emCache) return emCache;

  const cotacoes = await lerChave<QuotesSnapshot>(
    env,
    "cotacoes",
    "/api/cotacoes.json",
  );
  const noticias = await lerChave<NewsSnapshot>(
    env,
    "noticias",
    "/api/noticias.json",
  );
  const live = await lerChave<LiveSnapshot>(env, "live", "/api/live.json");
  const indicadores = await lerChave<IndicatorsSnapshot>(
    env,
    "indicadores",
    "/api/indicadores.json",
  );

  let corpo: unknown = null;
  if (url.pathname === "/api/cotacoes.json") corpo = cotacoes;
  else if (url.pathname === "/api/noticias.json") corpo = noticias;
  else if (url.pathname === "/api/live.json") corpo = live;
  else if (url.pathname === "/api/indicadores.json") corpo = indicadores;
  else if (url.pathname === "/api/home.json") {
    const home: HomePayload = {
      geradoEm:
        noticias?.geradoEm ?? cotacoes?.geradoEm ?? new Date().toISOString(),
      cotacoes: cotacoes ?? {
        geradoEm: "",
        fuso: "America/Sao_Paulo",
        aviso: "Sem coleta.",
        itens: [],
      },
      noticias: noticias ?? {
        geradoEm: "",
        fuso: "America/Sao_Paulo",
        aviso: "Sem coleta.",
        itens: [],
        fontes: [],
        cursor: 0,
        falhasSeguidas: {},
        pausaAteCiclo: {},
        ciclo: 0,
      },
      live: live ?? {
        geradoEm: "",
        canalId: "",
        videoId: null,
        titulo: null,
        publicadoEm: null,
        thumbnail: null,
        url: null,
        fonte: "",
        status: "indisponivel",
        aoVivo: false,
        aviso: "Sem coleta.",
      },
      indicadores: indicadores ?? {
        geradoEm: "",
        fuso: "America/Sao_Paulo",
        selic: {
          nome: "Selic meta",
          valor: null,
          unidade: "% a.a.",
          data: null,
          fonte: "BCB",
          serie: "432",
          status: "indisponivel",
          aviso: "Sem coleta.",
          classificacao: null,
          classificacaoOriginal: null,
        },
        medoGanancia: {
          nome: "Medo e ganância",
          valor: null,
          unidade: "0–100",
          data: null,
          fonte: "alternative.me",
          serie: null,
          status: "indisponivel",
          aviso: "Sem coleta.",
          classificacao: null,
          classificacaoOriginal: null,
        },
      },
    };
    corpo = home;
  }

  if (!corpo)
    return new Response(JSON.stringify({ erro: "não encontrado" }), {
      status: 404,
      headers: JSON_HEADERS,
    });
  const response = new Response(JSON.stringify(corpo), {
    headers: JSON_HEADERS,
  });
  ctx.waitUntil(cache.put(chaveCache, response.clone()));
  return response;
}

async function agenda(cron: string, env: Env): Promise<void> {
  const agora = new Date();
  if (cron === "*/5 * * * *") {
    const anterior = await lerChave<QuotesSnapshot>(
      env,
      "cotacoes",
      "/api/cotacoes.json",
    );
    const cotacoes = await coletarCotacoes(agora, anterior?.itens ?? []);
    await gravarSeMudou(env, "cotacoes", cotacoes);
    return;
  }
  if (cron === "*/10 * * * *") {
    const anterior = await lerChave<NewsSnapshot>(
      env,
      "noticias",
      "/api/noticias.json",
    );
    const noticias = await coletarLoteNoticias(anterior, agora);
    await gravarSeMudou(env, "noticias", noticias);
    await gravarHistorico(env, noticias);
    return;
  }
  if (cron === "0 * * * *") {
    const liveAnterior = await lerChave<LiveSnapshot>(
      env,
      "live",
      "/api/live.json",
    );
    const indicadoresAnterior = await lerChave<IndicatorsSnapshot>(
      env,
      "indicadores",
      "/api/indicadores.json",
    );
    const [live, indicadores] = await Promise.all([
      coletarLive(agora, liveAnterior),
      coletarIndicadores(agora, indicadoresAnterior),
    ]);
    await gravarSeMudou(env, "live", live);
    await gravarSeMudou(env, "indicadores", indicadores);
  }
}

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    return responder(request, env, ctx);
  },
  scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext): void {
    ctx.waitUntil(agenda(event.cron, env));
  },
};
