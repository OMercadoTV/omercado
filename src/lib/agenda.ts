export type JanelaAgenda = "hoje" | "amanha" | "semana";
export type DestaqueAgenda = "fomc" | "copom" | "ipca" | "pib" | "pnad";

export interface EventoOficial {
  id: string;
  nome: string;
  dia: string;
  hora: string | null;
  pais: "EUA" | "Brasil";
  importancia: 2 | 3;
  anterior: null;
  projecao: null;
  atual: null;
  destaque: DestaqueAgenda;
  fonte: string;
}

export function somarDias(iso: string, dias: number): string {
  const [ano, mes, dia] = iso.split("-").map(Number);
  const data = new Date(Date.UTC(ano, (mes ?? 1) - 1, dia ?? 1));
  data.setUTCDate(data.getUTCDate() + dias);
  return data.toISOString().slice(0, 10);
}

export function naJanela(
  dia: string,
  hoje: string,
  janela: JanelaAgenda,
): boolean {
  if (janela === "hoje") return dia === hoje;
  if (janela === "amanha") return dia === somarDias(hoje, 1);
  return dia >= hoje && dia <= somarDias(hoje, 6);
}

export function eventosFomc(
  reunioes: { inicio: string; fim: string; projecoes: boolean }[],
  fonte: string,
): EventoOficial[] {
  return reunioes.map((reuniao) => ({
    id: `fomc-${reuniao.fim}`,
    nome: reuniao.projecoes ? "FOMC, com projeções" : "FOMC",
    dia: reuniao.fim,
    hora: null,
    pais: "EUA",
    importancia: 3,
    anterior: null,
    projecao: null,
    atual: null,
    destaque: "fomc",
    fonte,
  }));
}

export function eventosCopom(
  reunioes: { inicio: string; fim: string }[],
  fonte: string,
): EventoOficial[] {
  return reunioes.map((reuniao) => ({
    id: `copom-${reuniao.fim}`,
    nome: "Copom",
    dia: reuniao.fim,
    hora: null,
    pais: "Brasil",
    importancia: 3,
    anterior: null,
    projecao: null,
    atual: null,
    destaque: "copom",
    fonte,
  }));
}

export function eventosIbge(
  itens: {
    id: string;
    nome: string;
    dia: string;
    hora: string;
    referencia: string;
  }[],
  fonte: string,
): EventoOficial[] {
  return itens.map((item) => ({
    id: item.id,
    nome: `${item.nome}, referência ${item.referencia}`,
    dia: item.dia,
    hora: item.hora,
    pais: "Brasil",
    importancia: item.nome.startsWith("PNAD") ? 2 : 3,
    anterior: null,
    projecao: null,
    atual: null,
    destaque: item.nome.startsWith("IPCA")
      ? "ipca"
      : item.nome.startsWith("PIB")
        ? "pib"
        : "pnad",
    fonte,
  }));
}

export function filtrarJanela(
  eventos: EventoOficial[],
  hoje: string,
  janela: JanelaAgenda,
): EventoOficial[] {
  return eventos
    .filter((evento) => naJanela(evento.dia, hoje, janela))
    .sort((a, b) => a.dia.localeCompare(b.dia) || a.nome.localeCompare(b.nome));
}

export function proximos(
  eventos: EventoOficial[],
  hoje: string,
): EventoOficial[] {
  return eventos
    .filter((evento) => evento.dia >= hoje)
    .sort((a, b) => a.dia.localeCompare(b.dia) || a.nome.localeCompare(b.nome));
}
