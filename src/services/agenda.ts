import calendario from "../data/calendario-oficial.json";
import {
  type AgendaSnapshot,
  diaNoFuso,
  type EventoAgenda,
  eventoCopom,
  eventoForex,
  eventoIbge,
  type ItemForex,
  type ItemIbge,
  intervaloColeta,
  montarAgenda,
} from "../lib/agenda.ts";
import { fetchText } from "./collect.ts";

const FEED_SEMANA = "https://nfs.faireconomy.media/ff_calendar_thisweek.json";
const IBGE = "https://servicodados.ibge.gov.br/api/v3/calendario";
const COPOM =
  "https://www.bcb.gov.br/api/servico/sitebcb/calendario/anual?lista=Reuni%C3%B5es+do+Copom";

function listaForex(corpo: string): ItemForex[] | null {
  try {
    const valor = JSON.parse(corpo) as unknown;
    if (!Array.isArray(valor)) return null;
    return valor.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const bruto = item as Record<string, unknown>;
      if (typeof bruto.title !== "string" || typeof bruto.date !== "string") {
        return [];
      }
      return [
        {
          title: bruto.title,
          country: typeof bruto.country === "string" ? bruto.country : "",
          date: bruto.date,
          impact: typeof bruto.impact === "string" ? bruto.impact : "",
          forecast: typeof bruto.forecast === "string" ? bruto.forecast : "",
          previous: typeof bruto.previous === "string" ? bruto.previous : "",
        },
      ];
    });
  } catch {
    return null;
  }
}

function listaIbge(corpo: string): ItemIbge[] | null {
  try {
    const valor = JSON.parse(corpo) as { items?: unknown };
    if (!Array.isArray(valor.items)) return null;
    return valor.items.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const bruto = item as Record<string, unknown>;
      if (
        typeof bruto.titulo !== "string" ||
        typeof bruto.data_divulgacao !== "string"
      ) {
        return [];
      }
      return [{ titulo: bruto.titulo, data_divulgacao: bruto.data_divulgacao }];
    });
  } catch {
    return null;
  }
}

function finsCopomDoJson(corpo: string): string[] | null {
  try {
    const valor = JSON.parse(corpo) as unknown;
    const pilha = Array.isArray(valor) ? valor : [];
    const conteudo =
      valor && typeof valor === "object" && "conteudo" in valor
        ? (valor as { conteudo?: unknown }).conteudo
        : pilha;
    if (!Array.isArray(conteudo)) return null;
    const fins = conteudo.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const bruto = item as Record<string, unknown>;
      const fim = bruto.fim ?? bruto.dataFim ?? bruto.dataEvento;
      if (typeof fim !== "string") return [];
      const dia = fim.slice(0, 10);
      return /^\d{4}-\d{2}-\d{2}$/.test(dia) ? [dia] : [];
    });
    return fins.length > 0 ? fins : null;
  } catch {
    return null;
  }
}

function copomReservado(): string[] {
  return calendario.copom.reunioes.map((reuniao) => reuniao.fim);
}

function guardar(
  eventos: EventoAgenda[],
  faixa: { de: string; ate: string },
): EventoAgenda[] {
  const unicos = new Map<string, EventoAgenda>();
  for (const evento of eventos) {
    if (evento.dia < faixa.de || evento.dia > faixa.ate) continue;
    unicos.set(evento.id, evento);
  }
  return [...unicos.values()].sort(
    (a, b) =>
      a.dia.localeCompare(b.dia) ||
      (a.hora ?? "99:99").localeCompare(b.hora ?? "99:99") ||
      a.nome.localeCompare(b.nome, "pt-BR"),
  );
}

export async function coletarAgenda(
  reserva: AgendaSnapshot | null,
  agora = new Date(),
): Promise<AgendaSnapshot | null> {
  const hoje = diaNoFuso(agora, "America/Sao_Paulo");
  const faixa = intervaloColeta(hoje);
  const [ff, ibge, copomHttp] = await Promise.all([
    fetchText(FEED_SEMANA),
    fetchText(
      `${IBGE}?de=${encodeURIComponent(faixa.de)}&ate=${encodeURIComponent(faixa.ate)}`,
    ),
    fetchText(COPOM),
  ]);
  const forex = ff.ok ? listaForex(ff.body) : null;
  const divulgacoes = ibge.ok ? listaIbge(ibge.body) : null;
  const copomLido = copomHttp.ok ? finsCopomDoJson(copomHttp.body) : null;
  if (!forex && !divulgacoes && !copomLido && reserva) return reserva;

  const doFeed = forex
    ? forex.flatMap((item) => {
        const evento = eventoForex(item);
        return evento ? [evento] : [];
      })
    : (reserva?.eventos.filter((evento) => evento.id.startsWith("ff-")) ?? []);
  const oficiais = divulgacoes
    ? divulgacoes.flatMap((item) => {
        const evento = eventoIbge(item);
        return evento ? [evento] : [];
      })
    : (reserva?.eventos.filter((evento) => evento.id.startsWith("ibge-")) ??
      []);
  const copom = (copomLido ?? copomReservado()).flatMap((fim) => {
    const evento = eventoCopom(fim);
    return evento ? [evento] : [];
  });
  const eventos = guardar([...doFeed, ...oficiais, ...copom], faixa);
  if (eventos.length === 0 && reserva) return reserva;
  if (reserva && JSON.stringify(reserva.eventos) === JSON.stringify(eventos)) {
    return reserva;
  }
  return { geradoEm: agora.toISOString(), eventos };
}

export function agendaDoSnapshot(
  forex: ItemForex[],
  ibge: ItemIbge[],
  agora: Date,
): AgendaSnapshot {
  const hoje = diaNoFuso(agora, "America/Sao_Paulo");
  return {
    geradoEm: agora.toISOString(),
    eventos: montarAgenda(forex, ibge, copomReservado(), hoje),
  };
}
