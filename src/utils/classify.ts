import type { NewsSource } from "../config/news-sources.config.ts";
import type { Categoria } from "../types/index.ts";

const REGRAS: { categoria: Categoria; termos: string[] }[] = [
  {
    categoria: "criptomoedas",
    termos: [
      "bitcoin",
      "ethereum",
      "cripto",
      "crypto",
      "blockchain",
      "stablecoin",
      "solana",
      "binance",
      "defi",
      "token",
    ],
  },
  {
    categoria: "mercados",
    termos: [
      "ibovespa",
      "bolsa",
      "acao",
      "acoes",
      "dolar",
      "petroleo",
      "brent",
      "wti",
      "ouro",
      "nasdaq",
      "dow jones",
      "s&p",
      "sp500",
      "commodity",
      "commodities",
      "pregao",
      "mini indice",
    ],
  },
  {
    categoria: "economia",
    termos: [
      "pib",
      "inflacao",
      "ipca",
      "selic",
      "juros",
      "copom",
      "fiscal",
      "desemprego",
      "emprego",
      "salario",
      "igpm",
      "igp-m",
      "focus",
      "banco central",
      "tesouro",
      "deficit",
      "divida",
      "imposto",
      "arrecadacao",
      "previdencia",
    ],
  },
  {
    categoria: "politica",
    termos: [
      "congresso",
      "camara",
      "senado",
      "stf",
      "governo",
      "lula",
      "ministro",
      "eleicao",
      "reforma",
      "decreto",
      "medida provisoria",
      "planalto",
      "pec",
    ],
  },
  {
    categoria: "investimentos",
    termos: [
      "fundo",
      "dividendo",
      "fii",
      "tesouro direto",
      "carteira",
      "renda fixa",
      "cdb",
      "acao pagadora",
    ],
  },
  {
    categoria: "negocios",
    termos: [
      "fusao",
      "aquisicao",
      "balanco",
      "empresa",
      "startup",
      "faturamento",
      "ipo",
      "lucro liquido",
    ],
  },
  {
    categoria: "internacional",
    termos: [
      "fed",
      "federal reserve",
      "china",
      "eua",
      "europa",
      "bce",
      "trump",
      "guerra",
      "otan",
      "powell",
    ],
  },
];

function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase();
}

export function isUrgent(titulo: string): boolean {
  return /\b(urgente|breaking|ultima hora)\b/i.test(fold(titulo));
}

/** null = a manchete não entra (feed geral sem tema do portal). */
export function classify(
  titulo: string,
  tags: string[],
  source: NewsSource,
): Categoria | null {
  const texto = fold(`${titulo} ${tags.join(" ")}`);
  const placar = new Map<Categoria, number>();
  for (const regra of REGRAS) {
    let pontos = 0;
    for (const termo of regra.termos) {
      if (texto.includes(fold(termo))) pontos += 1;
    }
    if (pontos > 0) placar.set(regra.categoria, pontos);
  }
  let escolhida: Categoria | null = null;
  let melhor = 0;
  for (const [categoria, pontos] of placar) {
    if (pontos > melhor) {
      melhor = pontos;
      escolhida = categoria;
    }
  }
  if (!escolhida) {
    if (source.exigeTemaFinanceiro) return null;
    return source.categoriaPadrao;
  }
  return escolhida;
}
