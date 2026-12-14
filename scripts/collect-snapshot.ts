import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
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

const root = resolve(import.meta.dirname, "..");
const dataDir = resolve(root, "src/data/snapshot");
const apiDir = resolve(root, "public/api");

function ler<T>(path: string): T | null {
  try {
    return JSON.parse(readFileSync(path, "utf8")) as T;
  } catch {
    return null;
  }
}

function gravar(nome: string, valor: unknown): void {
  const json = `${JSON.stringify(valor, null, 2)}\n`;
  writeFileSync(resolve(dataDir, nome), json);
  writeFileSync(resolve(apiDir, nome), json);
}

const agora = new Date();
mkdirSync(dataDir, { recursive: true });
mkdirSync(apiDir, { recursive: true });

const noticiasAnterior = ler<NewsSnapshot>(resolve(dataDir, "noticias.json"));
const cotacoesAnterior = ler<QuotesSnapshot>(resolve(dataDir, "cotacoes.json"));
const liveAnterior = ler<LiveSnapshot>(resolve(dataDir, "live.json"));
const indicadoresAnterior = ler<IndicatorsSnapshot>(
  resolve(dataDir, "indicadores.json"),
);

const [cotacoes, live, indicadores] = await Promise.all([
  coletarCotacoes(agora, cotacoesAnterior?.itens ?? []),
  coletarLive(agora, liveAnterior),
  coletarIndicadores(agora, indicadoresAnterior),
]);
const noticias: NewsSnapshot = noticiasAnterior ?? {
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
noticias.itens = [];
noticias.fontes = [];
noticias.aviso = "O portal não republica manchetes de outros veículos.";

const home: HomePayload = {
  geradoEm: noticias.geradoEm,
  cotacoes,
  noticias,
  live,
  indicadores,
};

gravar("noticias.json", noticias);
gravar("cotacoes.json", cotacoes);
gravar("live.json", live);
gravar("indicadores.json", indicadores);
gravar("home.json", home);

const ok = noticias.fontes.filter((fonte) => fonte.status === "ok").length;
const falha = noticias.fontes.filter((fonte) => fonte.status !== "ok");
console.log(
  `noticias ${noticias.itens.length} itens, fontes ok ${ok}, falhas ${falha.length}`,
);
for (const fonte of falha) console.log(`  falha ${fonte.id}: ${fonte.erro}`);
console.log(
  `cotacoes ${cotacoes.itens.map((item) => `${item.simbolo}=${item.preco ?? "indisponivel"}(${item.status})`).join(" ")}`,
);
console.log(`live ${live.status} ${live.videoId ?? ""} ${live.titulo ?? ""}`);
console.log(
  `selic ${indicadores.selic.valor ?? "indisponivel"} medo ${indicadores.medoGanancia.valor ?? "indisponivel"}`,
);
