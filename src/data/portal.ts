import type {
  IndicatorsSnapshot,
  LiveSnapshot,
  QuotesSnapshot,
} from "../types/index.ts";
import cotacoesJson from "./snapshot/cotacoes.json";
import indicadoresJson from "./snapshot/indicadores.json";
import liveJson from "./snapshot/live.json";

export const cotacoes = cotacoesJson as QuotesSnapshot;
export const live = liveJson as LiveSnapshot;
export const indicadores = indicadoresJson as IndicatorsSnapshot;
