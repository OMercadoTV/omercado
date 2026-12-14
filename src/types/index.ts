export const CATEGORIAS = [
  "ultimas",
  "mercados",
  "economia",
  "politica",
  "internacional",
  "criptomoedas",
  "investimentos",
  "negocios",
  "tecnologia",
  "curiosidades",
] as const;

export type Categoria = (typeof CATEGORIAS)[number];

export type StatusDado = "ok" | "atrasado" | "fechamento" | "indisponivel";

export interface NewsItem {
  id: string;
  titulo: string;
  resumo: string | null;
  fonte: string;
  fonteId: string;
  url: string;
  publicadoEm: string;
  coletadoEm: string;
  categoria: Categoria;
  tags: string[];
  urgente: boolean;
}

export interface FonteColeta {
  id: string;
  nome: string;
  status: "ok" | "falha" | "pausa";
  itens: number;
  erro: string | null;
  coletadoEm: string;
}

export interface NewsSnapshot {
  geradoEm: string;
  fuso: "America/Sao_Paulo";
  aviso: string;
  itens: NewsItem[];
  fontes: FonteColeta[];
  cursor: number;
  falhasSeguidas: Record<string, number>;
  pausaAteCiclo: Record<string, number>;
  ciclo: number;
}

export interface Quote {
  id: string;
  nome: string;
  simbolo: string;
  grupo: "cripto" | "cambio" | "indice" | "commodity";
  preco: number | null;
  variacaoPercentual: number | null;
  moeda: string;
  decimais: number;
  fonte: string;
  horaDaFonte: string | null;
  horaDaColeta: string | null;
  status: StatusDado;
  aviso: string | null;
}

export interface QuotesSnapshot {
  geradoEm: string;
  fuso: "America/Sao_Paulo";
  aviso: string;
  itens: Quote[];
}

export interface LiveSnapshot {
  geradoEm: string;
  canalId: string;
  videoId: string | null;
  titulo: string | null;
  publicadoEm: string | null;
  thumbnail: string | null;
  url: string | null;
  fonte: string;
  status: "ok" | "indisponivel";
  aoVivo: boolean;
  aviso: string | null;
}

export interface IndicadorPonto {
  nome: string;
  valor: number | null;
  unidade: string;
  data: string | null;
  fonte: string;
  serie: string | null;
  status: StatusDado;
  aviso: string | null;
  classificacao: string | null;
  classificacaoOriginal: string | null;
}

export interface IndicatorsSnapshot {
  geradoEm: string;
  fuso: "America/Sao_Paulo";
  selic: IndicadorPonto;
  cdi: IndicadorPonto;
  ipca12m: IndicadorPonto;
  focusIpca: IndicadorPonto;
  medoGanancia: IndicadorPonto;
}

export interface HomePayload {
  geradoEm: string;
  cotacoes: QuotesSnapshot;
  noticias: NewsSnapshot;
  live: LiveSnapshot;
  indicadores: IndicatorsSnapshot;
}
