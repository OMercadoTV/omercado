export type JanelaAgenda = "hoje" | "amanha" | "semana";

export interface EventoOficial {
  id: string;
  nome: string;
  dia: string;
  hora: null;
  pais: "EUA";
  importancia: 3;
  anterior: null;
  projecao: null;
  atual: null;
  destaque: "fomc";
  fonte: string;
  projecoes: boolean;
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
    nome: reuniao.projecoes ? "FOMC · com projeções" : "FOMC",
    dia: reuniao.fim,
    hora: null,
    pais: "EUA",
    importancia: 3,
    anterior: null,
    projecao: null,
    atual: null,
    destaque: "fomc",
    fonte,
    projecoes: reuniao.projecoes,
  }));
}

export function filtrarJanela(
  eventos: EventoOficial[],
  hoje: string,
  janela: JanelaAgenda,
): EventoOficial[] {
  return eventos.filter((evento) => naJanela(evento.dia, hoje, janela));
}

export function proximos(
  eventos: EventoOficial[],
  hoje: string,
): EventoOficial[] {
  return eventos.filter((evento) => evento.dia >= hoje);
}
