export type JanelaAgenda = "ontem" | "hoje" | "amanha" | "semana" | "proxima";
export type PaisAgenda =
  "Brasil" | "EUA" | "Zona do Euro" | "China" | "Reino Unido" | "Japão";
export type MoedaAgenda = "BRL" | "USD" | "EUR" | "CNY" | "GBP" | "JPY";

export interface EventoAgenda {
  id: string;
  nome: string;
  instante: string | null;
  dia: string;
  hora: string | null;
  horaRioBranco: string | null;
  pais: PaisAgenda;
  moeda: MoedaAgenda;
  importancia: 1 | 2 | 3;
  atual: string | null;
  projecao: string | null;
  anterior: string | null;
}

export interface AgendaSnapshot {
  geradoEm: string;
  eventos: EventoAgenda[];
}

export interface ItemForex {
  title: string;
  country: string;
  date: string;
  impact: string;
  forecast: string;
  previous: string;
}

export interface ItemIbge {
  titulo: string;
  data_divulgacao: string;
}

const FUSO_BRASILIA = "America/Sao_Paulo";
const FUSO_RIO_BRANCO = "America/Rio_Branco";

const PAIS_DA_MOEDA: Record<string, { pais: PaisAgenda; moeda: MoedaAgenda }> =
  {
    BRL: { pais: "Brasil", moeda: "BRL" },
    USD: { pais: "EUA", moeda: "USD" },
    EUR: { pais: "Zona do Euro", moeda: "EUR" },
    CNY: { pais: "China", moeda: "CNY" },
    GBP: { pais: "Reino Unido", moeda: "GBP" },
    JPY: { pais: "Japão", moeda: "JPY" },
  };

const NOMES: Record<string, string> = {
  "ADP Weekly Employment Change": "Emprego semanal da ADP",
  "API Weekly Statistical Bulletin": "Boletim semanal de petróleo da API",
  "Average Earnings Index 3m/y": "Salário médio, 3 meses anualizado",
  "BOJ Policy Rate": "Taxa do Banco do Japão",
  "BOJ Press Conference": "Coletiva do Banco do Japão",
  "Belgian NBB Business Climate": "Clima de negócios da Bélgica",
  "Building Permits": "Alvarás de construção",
  "Business Inventories m/m": "Estoques das empresas, mensal",
  "CB Leading Index m/m": "Índice antecedente, mensal",
  "CBI Industrial Order Expectations":
    "Expectativa de pedidos industriais, CBI",
  "CPI y/y": "Inflação ao consumidor, anual",
  "Capacity Utilization Rate": "Uso da capacidade instalada",
  "Claimant Count Change": "Pedidos de seguro-desemprego",
  "Core CPI y/y": "Núcleo da inflação ao consumidor, anual",
  "Core Machinery Orders m/m": "Pedidos de máquinas, mensal",
  "Core PPI m/m": "Núcleo do PPI, mensal",
  "Core Retail Sales m/m": "Núcleo das vendas no varejo, mensal",
  "Crude Oil Inventories": "Estoques de petróleo",
  "Current Account": "Conta corrente",
  "ECB Press Conference": "Coletiva do Banco Central Europeu",
  "EU Economic Summit": "Cúpula econômica da União Europeia",
  "Empire State Manufacturing Index": "Índice industrial Empire State",
  "FOMC Member Bowman Speaks": "Discurso de Bowman, Fed",
  "FOMC Member Musalem Speaks": "Discurso de Musalem, Fed",
  "FOMC Member Williams Speaks": "Discurso de Williams, Fed",
  "Final CPI y/y": "Inflação ao consumidor final, anual",
  "Final Core CPI y/y": "Núcleo da inflação final, anual",
  "Fixed Asset Investment ytd/y": "Investimento em ativos fixos, no ano",
  "Flash Manufacturing PMI": "PMI industrial, prévia",
  "Flash Services PMI": "PMI de serviços, prévia",
  "French Flash Manufacturing PMI": "PMI industrial da França, prévia",
  "French Flash Services PMI": "PMI de serviços da França, prévia",
  "German Flash Manufacturing PMI": "PMI industrial da Alemanha, prévia",
  "German Flash Services PMI": "PMI de serviços da Alemanha, prévia",
  "German GfK Consumer Climate": "Confiança do consumidor da Alemanha, GfK",
  "German PPI m/m": "PPI da Alemanha, mensal",
  "German WPI m/m": "Preço por atacado da Alemanha, mensal",
  "German ZEW Economic Sentiment": "Sentimento econômico da Alemanha, ZEW",
  "German ifo Business Climate": "Clima de negócios da Alemanha, Ifo",
  "GfK Consumer Confidence": "Confiança do consumidor, GfK",
  "HMRC Payrolls Change": "Folha de pagamentos, HMRC",
  "HPI y/y": "Preço de imóveis, anual",
  "Housing Starts": "Inícios de construção",
  "Import Prices m/m": "Preços de importação, mensal",
  "Industrial Production m/m": "Produção industrial, mensal",
  "Industrial Production y/y": "Produção industrial, anual",
  "Italian Trade Balance": "Balança comercial da Itália",
  "M2 Money Supply y/y": "Oferta de moeda M2, anual",
  "MPC Member Mann Speaks": "Discurso de Mann, Banco da Inglaterra",
  "MPC Official Bank Rate Votes": "Votos da taxa básica, Banco da Inglaterra",
  "Main Refinancing Rate": "Taxa de refinanciamento do BCE",
  "Monetary Policy Statement": "Comunicado de política monetária",
  "Monetary Policy Summary": "Resumo de política monetária",
  "NAHB Housing Market Index": "Índice imobiliário NAHB",
  "NBS Press Conference": "Coletiva do departamento de estatística",
  "National Core CPI y/y": "Núcleo da inflação ao consumidor, anual",
  "Natural Gas Storage": "Estoques de gás natural",
  "New Home Prices m/m": "Preço de imóveis novos, mensal",
  "New Loans": "Novos empréstimos",
  "Official Bank Rate": "Taxa básica do Banco da Inglaterra",
  "PPI Input m/m": "PPI de insumos, mensal",
  "PPI Output m/m": "PPI de saída, mensal",
  "PPI m/m": "PPI, mensal",
  "Pending Home Sales m/m": "Vendas pendentes de imóveis, mensal",
  "Philly Fed Manufacturing Index": "Índice industrial do Fed da Filadélfia",
  "RPI y/y": "Índice de preços no varejo, anual",
  "Retail Sales m/m": "Vendas no varejo, mensal",
  "Retail Sales y/y": "Vendas no varejo, anual",
  "Revised Industrial Production m/m": "Produção industrial revisada, mensal",
  "Revised UoM Consumer Sentiment":
    "Confiança do consumidor, Michigan, revisada",
  "Revised UoM Inflation Expectations":
    "Expectativa de inflação, Michigan, revisada",
  "Rightmove HPI m/m": "Preço de imóveis Rightmove, mensal",
  "TIC Long-Term Purchases": "Compras externas de títulos de longo prazo",
  "Tankan Manufacturing Index": "Tankan da indústria",
  "Tankan Non-Manufacturing Index": "Tankan de serviços",
  "Tertiary Industry Activity m/m": "Atividade do setor de serviços, mensal",
  "Trade Balance": "Balança comercial",
  "Unemployment Claims": "Pedidos de seguro-desemprego",
  "Unemployment Rate": "Taxa de desemprego",
  "ZEW Economic Sentiment": "Sentimento econômico, ZEW",
};

export function somarDias(iso: string, dias: number): string {
  const [ano, mes, dia] = iso.split("-").map(Number);
  const data = new Date(Date.UTC(ano, (mes ?? 1) - 1, dia ?? 1));
  data.setUTCDate(data.getUTCDate() + dias);
  return data.toISOString().slice(0, 10);
}

export function diaNoFuso(data: Date, timeZone: string): string {
  return relogio(data.toISOString(), timeZone).dia;
}

export function segundaDaSemana(hoje: string): string {
  const [ano, mes, dia] = hoje.split("-").map(Number);
  const data = new Date(Date.UTC(ano ?? 2026, (mes ?? 1) - 1, dia ?? 1));
  const semana = data.getUTCDay();
  const delta = semana === 0 ? -6 : 1 - semana;
  return somarDias(hoje, delta);
}

export function intervaloDaJanela(
  hoje: string,
  janela: JanelaAgenda,
): { de: string; ate: string } {
  if (janela === "ontem") {
    const dia = somarDias(hoje, -1);
    return { de: dia, ate: dia };
  }
  if (janela === "hoje") return { de: hoje, ate: hoje };
  if (janela === "amanha") {
    const dia = somarDias(hoje, 1);
    return { de: dia, ate: dia };
  }
  const segunda = segundaDaSemana(hoje);
  if (janela === "semana") return { de: segunda, ate: somarDias(segunda, 6) };
  return { de: somarDias(segunda, 7), ate: somarDias(segunda, 13) };
}

export function intervaloColeta(hoje: string): { de: string; ate: string } {
  const segunda = segundaDaSemana(hoje);
  return { de: somarDias(hoje, -2), ate: somarDias(segunda, 14) };
}

export function relogio(
  iso: string,
  timeZone: string,
): { dia: string; hora: string } {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const ler = (tipo: Intl.DateTimeFormatPartTypes) =>
    partes.find((parte) => parte.type === tipo)?.value ?? "";
  return {
    dia: `${ler("year")}-${ler("month")}-${ler("day")}`,
    hora: `${ler("hour")}:${ler("minute")}`,
  };
}

export function horaPortalDe(hora: string | null): string {
  if (!hora) return "—";
  const match = hora.match(/^(\d{2}):(\d{2})$/);
  if (!match) return "—";
  return `${match[1]}h${match[2]}`;
}

export function textoCalendario(valor: string | null | undefined): string {
  const limpo = valor?.trim() ?? "";
  if (!limpo) return "—";
  return limpo.replace(/(\d)\.(\d)/g, "$1,$2");
}

export function traduzirEvento(titulo: string): string {
  const direto = NOMES[titulo.trim()];
  if (direto) return direto;
  return titulo
    .replaceAll(" m/m", ", mensal")
    .replaceAll(" y/y", ", anual")
    .replaceAll(" q/q", ", trimestral");
}

function nivel(impact: string): 1 | 2 | 3 | null {
  if (impact === "High") return 3;
  if (impact === "Medium") return 2;
  if (impact === "Low") return 1;
  return null;
}

function vazio(valor: string | undefined): string | null {
  const limpo = valor?.trim() ?? "";
  return limpo ? limpo : null;
}

function idEstavel(prefixo: string, partes: string[]): string {
  const corpo = partes
    .join("-")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${prefixo}-${corpo}`.slice(0, 120);
}

export function eventoForex(item: ItemForex): EventoAgenda | null {
  const lugar = PAIS_DA_MOEDA[item.country];
  const importancia = nivel(item.impact);
  if (!lugar || !importancia || !item.date) return null;
  const brasilia = relogio(item.date, FUSO_BRASILIA);
  const acre = relogio(item.date, FUSO_RIO_BRANCO);
  return {
    id: idEstavel("ff", [item.country, item.date, item.title]),
    nome: traduzirEvento(item.title),
    instante: item.date,
    dia: brasilia.dia,
    hora: brasilia.hora,
    horaRioBranco: acre.hora,
    pais: lugar.pais,
    moeda: lugar.moeda,
    importancia,
    atual: null,
    projecao: vazio(item.forecast),
    anterior: vazio(item.previous),
  };
}

function ibgeNome(titulo: string): { nome: string; importancia: 2 | 3 } | null {
  if (titulo === "Índice Nacional de Preços ao Consumidor Amplo") {
    return { nome: "IPCA", importancia: 3 };
  }
  if (titulo === "Índice Nacional de Preços ao Consumidor Amplo 15") {
    return { nome: "IPCA-15", importancia: 3 };
  }
  if (
    titulo === "Pesquisa Nacional por Amostra de Domicílios Contínua Mensal"
  ) {
    return { nome: "PNAD Contínua mensal", importancia: 2 };
  }
  if (titulo.startsWith("Sistema de Contas Nacionais Trimestrais")) {
    return { nome: "PIB trimestral", importancia: 3 };
  }
  return null;
}

export function eventoIbge(item: ItemIbge): EventoAgenda | null {
  const escolhido = ibgeNome(item.titulo.trim());
  const match = item.data_divulgacao.match(
    /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))/,
  );
  if (!escolhido || !match) return null;
  const dia = `${match[3]}-${match[2]}-${match[1]}`;
  const hora = match[4] && match[5] ? `${match[4]}:${match[5]}` : null;
  const instante = hora ? `${dia}T${hora}:00-03:00` : null;
  const acre = instante ? relogio(instante, FUSO_RIO_BRANCO) : null;
  return {
    id: idEstavel("ibge", [dia, escolhido.nome]),
    nome: escolhido.nome,
    instante,
    dia,
    hora,
    horaRioBranco: acre?.hora ?? null,
    pais: "Brasil",
    moeda: "BRL",
    importancia: escolhido.importancia,
    atual: null,
    projecao: null,
    anterior: null,
  };
}

export function eventoCopom(fim: string): EventoAgenda | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fim)) return null;
  return {
    id: `copom-${fim}`,
    nome: "Copom",
    instante: null,
    dia: fim,
    hora: null,
    horaRioBranco: null,
    pais: "Brasil",
    moeda: "BRL",
    importancia: 3,
    atual: null,
    projecao: null,
    anterior: null,
  };
}

export function montarAgenda(
  forex: ItemForex[],
  ibge: ItemIbge[],
  copomFins: string[],
  hoje: string,
): EventoAgenda[] {
  const faixa = intervaloColeta(hoje);
  const eventos = [
    ...forex.flatMap((item) => {
      const evento = eventoForex(item);
      return evento ? [evento] : [];
    }),
    ...ibge.flatMap((item) => {
      const evento = eventoIbge(item);
      return evento ? [evento] : [];
    }),
    ...copomFins.flatMap((fim) => {
      const evento = eventoCopom(fim);
      return evento ? [evento] : [];
    }),
  ];
  const unicos = new Map<string, EventoAgenda>();
  for (const evento of eventos) {
    if (evento.dia < faixa.de || evento.dia > faixa.ate) continue;
    unicos.set(evento.id, evento);
  }
  return [...unicos.values()].sort(compararEvento);
}

function compararEvento(a: EventoAgenda, b: EventoAgenda): number {
  const dia = a.dia.localeCompare(b.dia);
  if (dia !== 0) return dia;
  const horaA = a.hora ?? "99:99";
  const horaB = b.hora ?? "99:99";
  const hora = horaA.localeCompare(horaB);
  if (hora !== 0) return hora;
  return a.nome.localeCompare(b.nome, "pt-BR");
}

export function filtrarAgenda(
  eventos: EventoAgenda[],
  hoje: string,
  janela: JanelaAgenda,
  paises: PaisAgenda[],
  importancias: number[],
): EventoAgenda[] {
  const faixa = intervaloDaJanela(hoje, janela);
  const pais = new Set(paises);
  const peso = new Set(importancias);
  return eventos
    .filter(
      (evento) =>
        evento.dia >= faixa.de &&
        evento.dia <= faixa.ate &&
        pais.has(evento.pais) &&
        peso.has(evento.importancia),
    )
    .sort(compararEvento);
}

export function idDoProximo(
  eventos: EventoAgenda[],
  agora: Date,
): string | null {
  const marco = agora.getTime();
  let escolhido: EventoAgenda | null = null;
  for (const evento of eventos) {
    if (!evento.instante) continue;
    const instante = new Date(evento.instante).getTime();
    if (Number.isNaN(instante) || instante < marco) continue;
    if (
      !escolhido?.instante ||
      instante < new Date(escolhido.instante).getTime()
    ) {
      escolhido = evento;
    }
  }
  return escolhido?.id ?? null;
}

export function rotuloDia(iso: string): string {
  const [ano, mes, dia] = iso.split("-").map(Number);
  const data = new Date(Date.UTC(ano ?? 2026, (mes ?? 1) - 1, dia ?? 1));
  const texto = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(data);
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export const BANDEIRA: Record<MoedaAgenda, string> = {
  BRL: "🇧🇷",
  USD: "🇺🇸",
  EUR: "🇪🇺",
  CNY: "🇨🇳",
  GBP: "🇬🇧",
  JPY: "🇯🇵",
};

export const PAISES: PaisAgenda[] = [
  "Brasil",
  "EUA",
  "Zona do Euro",
  "China",
  "Reino Unido",
  "Japão",
];

export const JANELAS: { id: JanelaAgenda; rotulo: string }[] = [
  { id: "ontem", rotulo: "Ontem" },
  { id: "hoje", rotulo: "Hoje" },
  { id: "amanha", rotulo: "Amanhã" },
  { id: "semana", rotulo: "Esta semana" },
  { id: "proxima", rotulo: "Próxima semana" },
];
