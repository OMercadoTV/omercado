import { hrefDeBanner } from "../src/data/banners.ts";
import {
  coletarCotacoes,
  coletarIndicadores,
  coletarLive,
} from "../src/services/collect.ts";
import type {
  HomePayload,
  IndicatorsSnapshot,
  LiveSnapshot,
  NewsSnapshot,
  QuotesSnapshot,
} from "../src/types/index.ts";
import { SITE_ORIGEM, urlParaHost } from "../src/utils/og.ts";

export interface Env {
  ASSETS: Fetcher;
  OMERCADO_KV?: KVNamespace;
  DB?: D1Database;
  ANALYTICS?: AnalyticsEngineDataset;
  RELATORIO_SENHA?: string;
  CLOUDFLARE_ACCOUNT_ID?: string;
  ANALYTICS_API_TOKEN?: string;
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

const semManchetes: NewsSnapshot = {
  geradoEm: "",
  fuso: "America/Sao_Paulo",
  aviso: "O portal não republica manchetes de outros veículos.",
  itens: [],
  fontes: [],
  cursor: 0,
  falhasSeguidas: {},
  pausaAteCiclo: {},
  ciclo: 0,
};

function redirecionaAgenda(url: URL): Response | null {
  const caminho = url.pathname.replace(/\/+$/, "") || "/";
  if (caminho !== "/calendario" && caminho !== "/calendario/index.html") {
    return null;
  }
  return Response.redirect(new URL("/mercados", url.origin), 301);
}

async function responder(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  const url = new URL(request.url);
  const agenda = redirecionaAgenda(url);
  if (agenda) return agenda;
  if (!url.pathname.startsWith("/api/")) {
    const asset = await env.ASSETS.fetch(request);
    if (!url.hostname.endsWith(".workers.dev")) return asset;
    return marcarPreview(request, asset);
  }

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
  const noticias = semManchetes;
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
        cdi: {
          nome: "CDI diário",
          valor: null,
          unidade: "% ao dia",
          data: null,
          fonte: "BCB",
          serie: "12",
          status: "indisponivel",
          aviso: "Sem coleta.",
          classificacao: null,
          classificacaoOriginal: null,
        },
        ipca12m: {
          nome: "IPCA 12 meses",
          valor: null,
          unidade: "%",
          data: null,
          fonte: "BCB",
          serie: "13522",
          status: "indisponivel",
          aviso: "Sem coleta.",
          classificacao: null,
          classificacaoOriginal: null,
        },
        focusIpca: {
          nome: "Focus IPCA",
          valor: null,
          unidade: "%",
          data: null,
          fonte: "BCB",
          serie: null,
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
    if (env.OMERCADO_KV) {
      const antiga = await env.OMERCADO_KV.get("agenda");
      if (antiga !== null) await env.OMERCADO_KV.delete("agenda");
    }
  }
}

function marcarPreview(request: Request, resposta: Response): Response {
  const headers = new Headers(resposta.headers);
  headers.set("x-robots-tag", "noindex, nofollow");
  const marcada = new Response(resposta.body, {
    status: resposta.status,
    statusText: resposta.statusText,
    headers,
  });
  const tipo = headers.get("content-type") ?? "";
  if (!tipo.includes("text/html")) return marcada;
  const origem = new URL(request.url).origin;
  const trocar = (valor: string | null): string | null =>
    valor ? urlParaHost(valor, origem) : valor;
  return new HTMLRewriter()
    .on("head", {
      element(elemento) {
        elemento.append('<meta name="robots" content="noindex, nofollow">', {
          html: true,
        });
      },
    })
    .on("meta", {
      element(elemento) {
        const chave =
          elemento.getAttribute("property") ?? elemento.getAttribute("name");
        if (
          chave !== "og:image" &&
          chave !== "og:image:secure_url" &&
          chave !== "og:url" &&
          chave !== "twitter:image" &&
          chave !== "twitter:url"
        ) {
          return;
        }
        const atual = elemento.getAttribute("content");
        const novo = trocar(atual);
        if (novo && novo !== atual) elemento.setAttribute("content", novo);
      },
    })
    .on("link", {
      element(elemento) {
        if (elemento.getAttribute("rel") !== "canonical") return;
        const atual = elemento.getAttribute("href");
        if (!atual?.startsWith(SITE_ORIGEM)) return;
        elemento.setAttribute("href", urlParaHost(atual, origem));
      },
    })
    .transform(marcada);
}

function dispositivo(request: Request): string {
  const ch = request.headers.get("sec-ch-ua-mobile");
  if (ch === "?1") return "celular";
  const ua = request.headers.get("user-agent") ?? "";
  if (/tablet|ipad/i.test(ua)) return "tablet";
  if (/mobile/i.test(ua)) return "celular";
  return "computador";
}

function cfDe(request: Request): {
  pais: string;
  regiao: string;
  cidade: string;
} {
  const cf = request.cf as
    | { country?: string; region?: string; city?: string }
    | undefined;
  return {
    pais: cf?.country ?? "",
    regiao: cf?.region ?? "",
    cidade: cf?.city ?? "",
  };
}

function origem(request: Request, corpo: { ref?: string }): string {
  try {
    const url = new URL(corpo.ref || request.headers.get("referer") || "");
    return url.hostname || "direto";
  } catch {
    return "direto";
  }
}

function autorizado(request: Request, env: Env): boolean {
  if (request.headers.get("cf-access-authenticated-user-email")) return true;
  if (!env.RELATORIO_SENHA) return false;
  return (
    request.headers.get("authorization") === `Bearer ${env.RELATORIO_SENHA}`
  );
}

type CorpoEvento = {
  tipo?: string;
  path?: string;
  ref?: string;
  bannerId?: string;
};

function registrar(request: Request, env: Env, corpo: CorpoEvento): void {
  const tipo =
    corpo.tipo === "banner_impressao" || corpo.tipo === "banner_clique"
      ? corpo.tipo
      : "page";
  const local = cfDe(request);
  const caminho = corpo.path ?? new URL(request.url).pathname;
  env.ANALYTICS?.writeDataPoint({
    indexes: [tipo],
    blobs: [
      caminho.slice(0, 180),
      origem(request, corpo).slice(0, 120),
      local.pais,
      local.regiao,
      local.cidade,
      dispositivo(request),
      (corpo.bannerId ?? "").slice(0, 80),
    ],
    doubles: [1],
  });
}

async function evento(request: Request, env: Env): Promise<Response> {
  let corpo: CorpoEvento = {};
  try {
    corpo = (await request.json()) as CorpoEvento;
  } catch {
    corpo = {};
  }
  registrar(request, env, corpo);
  return new Response(null, { status: 204 });
}

async function clique(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const id = url.searchParams.get("id") ?? "";
  const destino = url.searchParams.get("to") ?? "";
  let alvo: URL;
  try {
    alvo = new URL(destino);
    if (alvo.protocol !== "http:" && alvo.protocol !== "https:") {
      throw new Error("protocolo");
    }
  } catch {
    return new Response("link inválido", { status: 400 });
  }
  if (!hrefDeBanner(destino)) {
    return new Response("link inválido", { status: 400 });
  }
  registrar(request, env, {
    tipo: "banner_clique",
    path: url.pathname,
    bannerId: id,
  });
  return Response.redirect(alvo.toString(), 302);
}

async function relatorio(request: Request, env: Env): Promise<Response> {
  if (!autorizado(request, env)) {
    return Response.json(
      {
        erro: "protegido",
        motivo: env.RELATORIO_SENHA
          ? "Informe a senha do relatório."
          : "Defina o secret RELATORIO_SENHA ou proteja esta rota com Cloudflare Access.",
      },
      { status: 401 },
    );
  }
  if (!env.ANALYTICS_API_TOKEN || !env.CLOUDFLARE_ACCOUNT_ID) {
    return Response.json({
      vazio: true,
      motivo:
        "Ainda não há consulta configurada. Crie o dataset omercado_eventos e os secrets CLOUDFLARE_ACCOUNT_ID e ANALYTICS_API_TOKEN. Nenhum número abaixo é estimativa.",
      linhas: [],
    });
  }
  const sql = `SELECT index1 AS tipo, blob1 AS caminho, blob2 AS origem, blob3 AS pais, blob4 AS regiao, blob7 AS banner, SUM(_sample_interval * double1) AS total FROM omercado_eventos WHERE timestamp > NOW() - INTERVAL '14' DAY GROUP BY tipo, caminho, origem, pais, regiao, banner LIMIT 200`;
  const resposta = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/analytics_engine/sql`,
    {
      method: "POST",
      headers: { authorization: `Bearer ${env.ANALYTICS_API_TOKEN}` },
      body: sql,
    },
  );
  if (!resposta.ok) {
    return Response.json({
      vazio: true,
      motivo: `A consulta ao Analytics Engine falhou (HTTP ${resposta.status}).`,
      linhas: [],
    });
  }
  const json = (await resposta.json()) as { data?: unknown[] };
  const linhas = json.data ?? [];
  return Response.json({
    vazio: linhas.length === 0,
    motivo: linhas.length === 0 ? "Nenhum evento no período." : null,
    linhas,
  });
}

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/evento" && request.method === "POST")
      return evento(request, env);
    if (url.pathname === "/api/clique") return clique(request, env);
    if (url.pathname === "/api/relatorio") return relatorio(request, env);
    return responder(request, env, ctx);
  },
  scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext): void {
    ctx.waitUntil(agenda(event.cron, env));
  },
};
