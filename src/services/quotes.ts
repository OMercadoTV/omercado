import {
  type Instrumento,
  instrumentosProprios,
} from "../config/markets.config.ts";
import type { Quote, QuotesSnapshot } from "../types/index.ts";
import { formatBrasilia, parseBrasiliaLocal } from "../utils/timezone.ts";

function numero(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value.replace(",", "."));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function cotacaoVazia(
  instrumento: Instrumento,
  agora: Date,
  aviso: string,
): Quote {
  return {
    id: instrumento.id,
    nome: instrumento.nome,
    simbolo: instrumento.simbolo,
    grupo: instrumento.grupo,
    preco: null,
    variacaoPercentual: null,
    moeda: instrumento.moeda,
    decimais: instrumento.decimais,
    fonte: instrumento.origem,
    horaDaFonte: null,
    horaDaColeta: formatBrasilia(agora).iso,
    status: "indisponivel",
    aviso,
  };
}

export function cotacaoBinance(
  instrumento: Instrumento,
  row: Record<string, unknown>,
  agora: Date,
): Quote {
  const preco = numero(row.lastPrice);
  const variacao = numero(row.priceChangePercent);
  const closeTime = numero(row.closeTime);
  const horaFonte = closeTime ? formatBrasilia(new Date(closeTime)).iso : null;
  if (preco === null || preco <= 0)
    return cotacaoVazia(
      instrumento,
      agora,
      "A Binance não devolveu preço numérico.",
    );
  const atrasoMs = horaFonte
    ? agora.getTime() - new Date(horaFonte).getTime()
    : 0;
  return {
    id: instrumento.id,
    nome: instrumento.nome,
    simbolo: instrumento.simbolo,
    grupo: "cripto",
    preco,
    variacaoPercentual: variacao,
    moeda: "USD",
    decimais: instrumento.decimais,
    fonte: "Binance",
    horaDaFonte: horaFonte,
    horaDaColeta: formatBrasilia(agora).iso,
    status: atrasoMs > 15 * 60 * 1000 ? "atrasado" : "ok",
    aviso:
      atrasoMs > 15 * 60 * 1000
        ? "Último preço da Binance está atrasado em relação à coleta."
        : null,
  };
}

export function cotacaoCoinGecko(
  instrumento: Instrumento,
  usd: number | null,
  variacao: number | null,
  atualizadoEm: number | null,
  agora: Date,
): Quote {
  if (usd === null || usd <= 0) {
    return cotacaoVazia(
      instrumento,
      agora,
      "A CoinGecko não devolveu preço numérico.",
    );
  }
  const horaFonte = atualizadoEm
    ? formatBrasilia(new Date(atualizadoEm * 1000)).iso
    : null;
  return {
    id: instrumento.id,
    nome: instrumento.nome,
    simbolo: instrumento.simbolo,
    grupo: "cripto",
    preco: usd,
    variacaoPercentual: variacao,
    moeda: "USD",
    decimais: instrumento.decimais,
    fonte: "CoinGecko",
    horaDaFonte: horaFonte,
    horaDaColeta: formatBrasilia(agora).iso,
    status: "ok",
    aviso: null,
  };
}

export function cotacaoAwesome(
  instrumento: Instrumento,
  row: Record<string, unknown>,
  agora: Date,
): Quote {
  const preco = numero(row.ask) ?? numero(row.bid);
  const variacao = numero(row.pctChange);
  const criado =
    typeof row.create_date === "string"
      ? parseBrasiliaLocal(row.create_date)
      : null;
  if (preco === null || preco <= 0)
    return cotacaoVazia(
      instrumento,
      agora,
      "A AwesomeAPI não devolveu preço numérico.",
    );
  const atrasoMs = criado ? agora.getTime() - criado.getTime() : 0;
  return {
    id: instrumento.id,
    nome: instrumento.nome,
    simbolo: instrumento.simbolo,
    grupo: "cambio",
    preco,
    variacaoPercentual: variacao,
    moeda: "BRL",
    decimais: instrumento.decimais,
    fonte: "AwesomeAPI",
    horaDaFonte: criado ? formatBrasilia(criado).iso : null,
    horaDaColeta: formatBrasilia(agora).iso,
    status: atrasoMs > 30 * 60 * 1000 ? "atrasado" : "ok",
    aviso: "Cotação de mercado da AwesomeAPI (venda). Não é a PTAX.",
  };
}

export function cotacaoPtax(
  instrumento: Instrumento,
  venda: number,
  dataHora: string,
  vendaAnterior: number | null,
  agora: Date,
  motivo: string,
): Quote {
  const instante = parseBrasiliaLocal(dataHora);
  const variacao =
    vendaAnterior && vendaAnterior > 0
      ? ((venda - vendaAnterior) / vendaAnterior) * 100
      : null;
  return {
    id: instrumento.id,
    nome: instrumento.nome,
    simbolo: instrumento.simbolo,
    grupo: "cambio",
    preco: venda,
    variacaoPercentual: variacao,
    moeda: "BRL",
    decimais: instrumento.decimais,
    fonte: "BCB PTAX",
    horaDaFonte: instante ? formatBrasilia(instante).iso : null,
    horaDaColeta: formatBrasilia(agora).iso,
    status: "fechamento",
    aviso: `PTAX de fechamento do Banco Central (venda). ${motivo}`,
  };
}

/** Se a coleta nova não tem preço, conserva o último valor e marca atraso. Nunca inventa número. */
export function mergeQuote(
  previous: Quote | undefined,
  incoming: Quote,
): Quote {
  if (incoming.preco !== null && incoming.status !== "indisponivel")
    return incoming;
  if (previous && previous.preco !== null) {
    const avisoBase =
      previous.aviso?.replace(
        /\s*Fonte indisponível nesta coleta; exibindo o último valor válido\.$/,
        "",
      ) ?? "";
    return {
      ...previous,
      status: "atrasado",
      aviso: avisoBase
        ? `${avisoBase} Fonte indisponível nesta coleta; exibindo o último valor válido.`
        : "Fonte indisponível nesta coleta; exibindo o último valor válido.",
    };
  }
  return incoming;
}

export function montarCotacoes(
  itens: Quote[],
  agora: Date,
  aviso: string,
): QuotesSnapshot {
  const porId = new Map(itens.map((item) => [item.id, item]));
  const ordenados = instrumentosProprios().map((instrumento) => {
    return (
      porId.get(instrumento.id) ??
      cotacaoVazia(instrumento, agora, "Sem coleta para este ativo.")
    );
  });
  return {
    geradoEm: formatBrasilia(agora).iso,
    fuso: "America/Sao_Paulo",
    aviso,
    itens: ordenados,
  };
}
