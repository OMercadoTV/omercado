import type { IndicadorPonto, IndicatorsSnapshot } from "../types/index.ts";
import { formatBrasilia } from "../utils/timezone.ts";

const MEDO: Record<string, string> = {
  "Extreme Fear": "Medo extremo",
  Fear: "Medo",
  Neutral: "Neutro",
  Greed: "Ganância",
  "Extreme Greed": "Ganância extrema",
};

export function pontoSelic(
  valor: number | null,
  data: string | null,
  agora: Date,
): IndicadorPonto {
  const futuro = data ? dataPartesFuturas(data, agora) : false;
  return {
    nome: "Selic meta",
    valor: futuro ? null : valor,
    unidade: "% a.a.",
    data: futuro ? null : data,
    fonte: "Banco Central do Brasil, SGS série 432",
    serie: "432",
    status: valor === null || futuro ? "indisponivel" : "ok",
    aviso: futuro
      ? "A série devolveu data futura e foi descartada."
      : "Meta da Selic. Não é taxa intradiária.",
    classificacao: null,
    classificacaoOriginal: null,
  };
}

function dataPartesFuturas(dataBr: string, agora: Date): boolean {
  const match = dataBr.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return false;
  const iso = `${match[3]}-${match[2]}-${match[1]}T23:59:59-03:00`;
  return Date.parse(iso) > agora.getTime() + 36 * 3600 * 1000;
}

export function pontoMedo(
  valor: number | null,
  classificacaoOriginal: string | null,
  timestampSegundos: number | null,
): IndicadorPonto {
  const data = timestampSegundos
    ? formatBrasilia(new Date(timestampSegundos * 1000)).data
    : null;
  const classificacao = classificacaoOriginal
    ? (MEDO[classificacaoOriginal] ?? null)
    : null;
  return {
    nome: "Medo e ganância",
    valor,
    unidade: "0–100",
    data,
    fonte: "alternative.me",
    serie: null,
    status: valor === null ? "indisponivel" : "ok",
    aviso: "Fonte: alternative.me, ao lado do índice. Atualização diária.",
    classificacao:
      classificacao ?? (classificacaoOriginal ? classificacaoOriginal : null),
    classificacaoOriginal,
  };
}

export function pontoNumero(
  nome: string,
  valor: number | null,
  unidade: string,
  data: string | null,
  fonte: string,
  serie: string | null,
  aviso: string,
): IndicadorPonto {
  return {
    nome,
    valor,
    unidade,
    data,
    fonte,
    serie,
    status: valor === null ? "indisponivel" : "ok",
    aviso,
    classificacao: null,
    classificacaoOriginal: null,
  };
}

export function montarIndicadores(
  selic: IndicadorPonto,
  cdi: IndicadorPonto,
  ipca12m: IndicadorPonto,
  focusIpca: IndicadorPonto,
  medo: IndicadorPonto,
  agora: Date,
): IndicatorsSnapshot {
  return {
    geradoEm: formatBrasilia(agora).iso,
    fuso: "America/Sao_Paulo",
    selic,
    cdi,
    ipca12m,
    focusIpca,
    medoGanancia: medo,
  };
}
