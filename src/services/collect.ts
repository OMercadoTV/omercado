import { liveFeedUrl } from "../config/channels.config.ts";
import {
  awesomeUrl,
  binanceTickerUrl,
  coinGeckoUrl,
  instrumentosProprios,
} from "../config/markets.config.ts";
import {
  fontesHabilitadas,
  type NewsSource,
  newsCollection,
} from "../config/news-sources.config.ts";
import type {
  IndicadorPonto,
  IndicatorsSnapshot,
  LiveSnapshot,
  NewsItem,
  NewsSnapshot,
  Quote,
  QuotesSnapshot,
} from "../types/index.ts";
import { brasiliaDateParts, formatBrasilia } from "../utils/timezone.ts";
import {
  montarIndicadores,
  pontoMedo,
  pontoNumero,
  pontoSelic,
} from "./indicators.ts";
import { liveDoFeed } from "./live.ts";
import { fonteEmPausa, ingestFeedXml, montarSnapshot } from "./news.ts";
import {
  cotacaoAwesome,
  cotacaoBinance,
  cotacaoCoinGecko,
  cotacaoPtax,
  cotacaoVazia,
  mergeQuote,
  montarCotacoes,
} from "./quotes.ts";

export const COLETA_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export async function fetchText(
  url: string,
  timeoutMs = 12000,
): Promise<{ ok: boolean; status: number; body: string }> {
  try {
    const response = await fetch(url, {
      headers: {
        "user-agent": COLETA_UA,
        accept:
          "application/rss+xml, application/atom+xml, application/xml, text/xml, application/json;q=0.9, */*;q=0.8",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(timeoutMs),
    });
    return {
      ok: response.ok,
      status: response.status,
      body: await response.text(),
    };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      body: error instanceof Error ? error.message : "falha de rede",
    };
  }
}

function jsonSeguro(body: string): unknown {
  try {
    return JSON.parse(body) as unknown;
  } catch {
    return null;
  }
}

export async function coletarCotacoes(
  agora: Date,
  anteriores: Quote[] = [],
): Promise<QuotesSnapshot> {
  const mapa = new Map(anteriores.map((item) => [item.id, item]));
  const proprios = instrumentosProprios();
  const respostaBinance = await fetchText(binanceTickerUrl);
  const porSimbolo = new Map<string, Record<string, unknown>>();
  if (respostaBinance.ok) {
    const data = jsonSeguro(respostaBinance.body);
    if (Array.isArray(data)) {
      for (const row of data) {
        if (row && typeof row === "object" && "symbol" in row) {
          porSimbolo.set(
            String((row as { symbol: unknown }).symbol),
            row as Record<string, unknown>,
          );
        }
      }
    }
  }
  const moedasGecko: Record<string, string> = {
    btc: "bitcoin",
    eth: "ethereum",
    sol: "solana",
  };
  const respostaGecko = await fetchText(coinGeckoUrl);
  const gecko =
    respostaGecko.ok && jsonSeguro(respostaGecko.body)
      ? (jsonSeguro(respostaGecko.body) as Record<string, unknown>)
      : null;
  const itens: Quote[] = [];
  for (const instrumento of proprios.filter(
    (item) => item.origem === "binance",
  )) {
    const bloco = gecko?.[moedasGecko[instrumento.id] ?? ""];
    const geckoRow =
      bloco && typeof bloco === "object"
        ? (bloco as Record<string, unknown>)
        : null;
    const vindoGecko = geckoRow
      ? cotacaoCoinGecko(
          instrumento,
          typeof geckoRow.usd === "number" ? geckoRow.usd : null,
          typeof geckoRow.usd_24h_change === "number"
            ? geckoRow.usd_24h_change
            : null,
          typeof geckoRow.last_updated_at === "number"
            ? geckoRow.last_updated_at
            : null,
          agora,
        )
      : null;
    if (vindoGecko && vindoGecko.status === "ok") {
      itens.push(mergeQuote(mapa.get(instrumento.id), vindoGecko));
      continue;
    }
    const row = porSimbolo.get(instrumento.codigo);
    const incoming = row
      ? cotacaoBinance(instrumento, row, agora)
      : cotacaoVazia(
          instrumento,
          agora,
          `CoinGecko e Binance sem preço (HTTP ${respostaGecko.status || respostaBinance.status || "sem resposta"}).`,
        );
    itens.push(mergeQuote(mapa.get(instrumento.id), incoming));
  }

  const respostaAwesome = await fetchText(awesomeUrl);
  const awesome = respostaAwesome.ok ? jsonSeguro(respostaAwesome.body) : null;
  const awesomeObj =
    awesome && typeof awesome === "object" && !Array.isArray(awesome)
      ? (awesome as Record<string, unknown>)
      : null;
  const faltantes: typeof proprios = [];
  for (const instrumento of proprios.filter(
    (item) => item.origem === "awesomeapi",
  )) {
    const chave = instrumento.codigo.replace("-", "");
    const row = awesomeObj?.[chave];
    if (row && typeof row === "object") {
      itens.push(
        mergeQuote(
          mapa.get(instrumento.id),
          cotacaoAwesome(instrumento, row as Record<string, unknown>, agora),
        ),
      );
    } else {
      faltantes.push(instrumento);
    }
  }
  for (const instrumento of faltantes) {
    const moedaPtax =
      instrumento.id === "eur"
        ? "EUR"
        : instrumento.id === "gbp"
          ? "GBP"
          : "USD";
    const serie = await ptaxRecente(moedaPtax, agora);
    const incoming = serie
      ? cotacaoPtax(
          instrumento,
          serie.venda,
          serie.dataHora,
          serie.anterior,
          agora,
          `AwesomeAPI indisponível (HTTP ${respostaAwesome.status || "sem resposta"}).`,
        )
      : cotacaoVazia(
          instrumento,
          agora,
          "AwesomeAPI e PTAX do Banco Central não responderam.",
        );
    itens.push(mergeQuote(mapa.get(instrumento.id), incoming));
  }
  const aviso =
    "Cripto: CoinGecko; se falhar, Binance. Câmbio: AwesomeAPI; se falhar, PTAX de fechamento do Banco Central, com atraso e sem ser o câmbio de balcão. Índices e commodities ficam no widget gratuito da TradingView.";
  return montarCotacoes(itens, agora, aviso);
}

async function ptaxRecente(
  moeda: "USD" | "EUR" | "GBP",
  agora: Date,
): Promise<{
  venda: number;
  dataHora: string;
  anterior: number | null;
} | null> {
  const partes = brasiliaDateParts(agora);
  let cursor = new Date(
    `${partes.ano}-${partes.mes}-${partes.dia}T15:00:00-03:00`,
  );
  const achados: { venda: number; dataHora: string }[] = [];
  for (let dia = 0; dia < 8 && achados.length < 2; dia += 1) {
    const data = brasiliaDateParts(cursor);
    const param = `${data.mes}-${data.dia}-${data.ano}`;
    const url =
      moeda === "USD"
        ? `https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarDia(dataCotacao=@dataCotacao)?@dataCotacao='${param}'&$top=20&$format=json&$select=cotacaoVenda,dataHoraCotacao`
        : `https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoMoedaDia(moeda=@moeda,dataCotacao=@dataCotacao)?@moeda='${moeda}'&@dataCotacao='${param}'&$top=20&$format=json&$select=cotacaoVenda,dataHoraCotacao,tipoBoletim`;
    const resposta = await fetchText(url);
    if (resposta.ok) {
      const json = jsonSeguro(resposta.body) as {
        value?: Record<string, unknown>[];
      } | null;
      const values = json?.value ?? [];
      const fechamento =
        [...values].reverse().find((item) =>
          String(item.tipoBoletim ?? "")
            .toLowerCase()
            .includes("fechamento"),
        ) ?? values.at(-1);
      const venda =
        typeof fechamento?.cotacaoVenda === "number"
          ? fechamento.cotacaoVenda
          : null;
      const dataHora =
        typeof fechamento?.dataHoraCotacao === "string"
          ? fechamento.dataHoraCotacao
          : null;
      if (venda && venda > 0 && dataHora) achados.push({ venda, dataHora });
    }
    cursor = new Date(cursor.getTime() - 24 * 3600 * 1000);
  }
  const primeiro = achados[0];
  if (!primeiro) return null;
  return { ...primeiro, anterior: achados[1]?.venda ?? null };
}

export async function coletarLoteNoticias(
  anterior: NewsSnapshot | null,
  agora: Date,
): Promise<NewsSnapshot> {
  const habilitadas = fontesHabilitadas();
  const ciclo = (anterior?.ciclo ?? 0) + 1;
  let index = anterior?.cursor ?? 0;
  const lote: NewsSource[] = [];
  let guard = 0;
  while (lote.length < newsCollection.lote && guard < habilitadas.length) {
    const source = habilitadas[index % habilitadas.length];
    index += 1;
    guard += 1;
    if (!source || fonteEmPausa(anterior, source.id, ciclo)) continue;
    lote.push(source);
  }
  const incoming: NewsItem[] = [];
  const runs: {
    source: NewsSource;
    result: Awaited<ReturnType<typeof ingestFeedXml>>;
  }[] = [];
  for (const source of lote) {
    const resposta = await fetchText(source.url);
    const result = resposta.ok
      ? await ingestFeedXml(
          resposta.body,
          source,
          agora,
          newsCollection.maxItensWorker,
        )
      : {
          itens: [],
          ok: false,
          erro: resposta.status
            ? `HTTP ${resposta.status}`
            : resposta.body.slice(0, 160),
        };
    runs.push({ source, result });
    if (result.ok) incoming.push(...result.itens);
  }
  const cursor = habilitadas.length ? index % habilitadas.length : 0;
  return montarSnapshot(anterior, incoming, runs, agora, cursor);
}

export async function coletarTodasNoticias(
  anterior: NewsSnapshot | null,
  agora: Date,
): Promise<NewsSnapshot> {
  const habilitadas = fontesHabilitadas();
  const incoming: NewsItem[] = [];
  const runs: {
    source: NewsSource;
    result: Awaited<ReturnType<typeof ingestFeedXml>>;
  }[] = [];
  let cursor = 0;
  const fila = [...habilitadas];
  while (fila.length) {
    const lote = fila.splice(0, 4);
    const resultados = await Promise.all(
      lote.map(async (source) => {
        const resposta = await fetchText(source.url);
        const result = resposta.ok
          ? await ingestFeedXml(
              resposta.body,
              source,
              agora,
              newsCollection.maxItensPorFonte,
            )
          : {
              itens: [],
              ok: false,
              erro: resposta.status
                ? `HTTP ${resposta.status}`
                : resposta.body.slice(0, 160),
            };
        return { source, result };
      }),
    );
    for (const run of resultados) {
      runs.push(run);
      if (run.result.ok) incoming.push(...run.result.itens);
    }
    cursor = (cursor + lote.length) % Math.max(habilitadas.length, 1);
  }
  return montarSnapshot(anterior, incoming, runs, agora, cursor);
}

export async function coletarLive(
  agora: Date,
  anterior: LiveSnapshot | null,
): Promise<LiveSnapshot> {
  const resposta = await fetchText(liveFeedUrl);
  if (!resposta.ok) {
    if (anterior?.videoId) {
      return {
        ...anterior,
        geradoEm: formatBrasilia(agora).iso,
        status: "ok",
        aviso: `Feed do YouTube indisponível (HTTP ${resposta.status || "sem resposta"}). Mantido o último vídeo identificado.`,
      };
    }
    return liveDoFeed("", agora);
  }
  const live = liveDoFeed(resposta.body, agora);
  if (live.status === "indisponivel" && anterior?.videoId) {
    return {
      ...anterior,
      geradoEm: formatBrasilia(agora).iso,
      aviso: "Feed sem item utilizável. Mantido o último vídeo identificado.",
    };
  }
  return live;
}

export async function coletarIndicadores(
  agora: Date,
  anterior: IndicatorsSnapshot | null,
): Promise<IndicatorsSnapshot> {
  const partes = brasiliaDateParts(agora);
  const fim = new Date(
    `${partes.ano}-${partes.mes}-${partes.dia}T12:00:00-03:00`,
  );
  const inicio = new Date(fim.getTime() - 45 * 24 * 3600 * 1000);
  const inicioPartes = brasiliaDateParts(inicio);
  const url = `https://api.bcb.gov.br/dados/serie/bcdata.sgs.432/dados?formato=json&dataInicial=${inicioPartes.dia}/${inicioPartes.mes}/${inicioPartes.ano}&dataFinal=${partes.dia}/${partes.mes}/${partes.ano}`;
  const selicRes = await fetchText(url);
  let selic = anterior?.selic ?? pontoSelic(null, null, agora);
  if (selicRes.ok) {
    const data = jsonSeguro(selicRes.body);
    if (Array.isArray(data) && data.length) {
      const ultimo = data.at(-1) as { data?: string; valor?: string };
      const valor = ultimo?.valor
        ? Number(ultimo.valor.replace(",", "."))
        : null;
      const ponto = pontoSelic(
        Number.isFinite(valor) ? valor : null,
        ultimo?.data ?? null,
        agora,
      );
      if (ponto.status === "ok") selic = ponto;
    }
  } else if (anterior && anterior.selic.valor !== null) {
    selic = {
      ...anterior.selic,
      status: "atrasado",
      aviso: "Série do BCB indisponível nesta coleta. Mantido o último valor.",
    };
  }

  const medoRes = await fetchText("https://api.alternative.me/fng/?limit=1");
  let medo = anterior?.medoGanancia ?? pontoMedo(null, null, null);
  if (medoRes.ok) {
    const data = jsonSeguro(medoRes.body) as {
      data?: {
        value?: string;
        value_classification?: string;
        timestamp?: string;
      }[];
    } | null;
    const row = data?.data?.[0];
    const valor = row?.value ? Number(row.value) : null;
    const ponto = pontoMedo(
      Number.isFinite(valor) ? valor : null,
      row?.value_classification ?? null,
      row?.timestamp ? Number(row.timestamp) : null,
    );
    if (ponto.status === "ok") medo = ponto;
  } else if (anterior && anterior.medoGanancia.valor !== null) {
    medo = {
      ...anterior.medoGanancia,
      status: "atrasado",
      aviso:
        "alternative.me indisponível nesta coleta. Mantido o último índice. Fonte: alternative.me.",
    };
  }
  const cdi = await serieSgs(
    12,
    "CDI diário",
    "% ao dia",
    "Taxa diária do CDI. Não é a taxa ao ano.",
    agora,
    anterior?.cdi,
  );
  const ipca12m = await serieSgs(
    13522,
    "IPCA 12 meses",
    "%",
    "Variação acumulada em 12 meses. A data é a do mês de referência.",
    agora,
    anterior?.ipca12m,
  );
  const focusIpca = await focusRecente(anterior?.focusIpca);
  return montarIndicadores(selic, cdi, ipca12m, focusIpca, medo, agora);
}

async function serieSgs(
  codigo: number,
  nome: string,
  unidade: string,
  aviso: string,
  agora: Date,
  anterior?: IndicadorPonto,
): Promise<IndicadorPonto> {
  const url = `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${codigo}/dados/ultimos/1?formato=json`;
  const resposta = await fetchText(url);
  if (!resposta.ok) {
    return (
      anterior ??
      pontoNumero(
        nome,
        null,
        unidade,
        null,
        "Banco Central do Brasil",
        String(codigo),
        aviso,
      )
    );
  }
  const data = jsonSeguro(resposta.body);
  const ultimo = Array.isArray(data) ? data.at(-1) : null;
  const bruto =
    ultimo && typeof ultimo === "object"
      ? (ultimo as { data?: string; valor?: string })
      : null;
  const valor = bruto?.valor ? Number(bruto.valor.replace(",", ".")) : null;
  const dataPonto = bruto?.data ?? null;
  if (dataPonto && dataPartesFuturas(dataPonto, agora)) {
    return (
      anterior ??
      pontoNumero(
        nome,
        null,
        unidade,
        null,
        "Banco Central do Brasil",
        String(codigo),
        "A série devolveu data futura e foi descartada.",
      )
    );
  }
  return pontoNumero(
    nome,
    Number.isFinite(valor) ? valor : null,
    unidade,
    dataPonto,
    `Banco Central do Brasil, SGS série ${codigo}`,
    String(codigo),
    aviso,
  );
}

function dataPartesFuturas(dataBr: string, agora: Date): boolean {
  const match = dataBr.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return false;
  const iso = `${match[3]}-${match[2]}-${match[1]}T23:59:59-03:00`;
  return Date.parse(iso) > agora.getTime() + 36 * 3600 * 1000;
}

async function focusRecente(
  anterior?: IndicadorPonto,
): Promise<IndicadorPonto> {
  const url =
    "https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata/ExpectativasMercadoAnuais?$top=1&$filter=Indicador%20eq%20'IPCA'&$orderby=Data%20desc&$format=json&$select=Indicador,Data,Media,DataReferencia";
  const resposta = await fetchText(url);
  if (!resposta.ok) {
    return (
      anterior ??
      pontoNumero(
        "Focus IPCA",
        null,
        "%",
        null,
        "Banco Central, Olinda",
        null,
        "Mediana do Focus para o IPCA do ano.",
      )
    );
  }
  const json = jsonSeguro(resposta.body) as {
    value?: { Data?: string; Media?: number; DataReferencia?: string }[];
  } | null;
  const row = json?.value?.[0];
  const valor = typeof row?.Media === "number" ? row.Media : null;
  const data = row?.Data ? row.Data.split("-").reverse().join("/") : null;
  return pontoNumero(
    "Focus IPCA",
    valor,
    "%",
    data,
    "Banco Central, Expectativas de Mercado (Olinda)",
    row?.DataReferencia ?? null,
    "Mediana anual do Focus para o IPCA. Não é o índice realizado.",
  );
}
