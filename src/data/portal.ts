import type {
  Categoria,
  IndicatorsSnapshot,
  LiveSnapshot,
  NewsItem,
  NewsSnapshot,
  QuotesSnapshot,
} from "../types/index.ts";
import cotacoesJson from "./snapshot/cotacoes.json";
import indicadoresJson from "./snapshot/indicadores.json";
import liveJson from "./snapshot/live.json";
import noticiasJson from "./snapshot/noticias.json";

export const noticias = noticiasJson as NewsSnapshot;
export const cotacoes = cotacoesJson as QuotesSnapshot;
export const live = liveJson as LiveSnapshot;
export const indicadores = indicadoresJson as IndicatorsSnapshot;

export const rotuloCategoria: Record<Categoria, string> = {
  ultimas: "Últimas",
  mercados: "Mercados",
  economia: "Economia",
  politica: "Política",
  internacional: "Internacional",
  criptomoedas: "Criptomoedas",
  investimentos: "Investimentos",
  negocios: "Negócios",
  tecnologia: "Tecnologia",
  curiosidades: "Curiosidades",
};

export function maisRecentes(limite = 12): NewsItem[] {
  return noticias.itens.slice(0, limite);
}

export function porCategoria(categoria: Categoria, limite = 12): NewsItem[] {
  return noticias.itens
    .filter((item) => item.categoria === categoria)
    .slice(0, limite);
}

export function principaisDoDia(): NewsItem[] {
  const vistas = new Set<string>();
  const saida: NewsItem[] = [];
  for (const item of noticias.itens) {
    if (vistas.has(item.categoria)) continue;
    vistas.add(item.categoria);
    saida.push(item);
  }
  return saida;
}
