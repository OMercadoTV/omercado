import {
  BANDEIRA,
  type EventoAgenda,
  filtrarAgenda,
  horaPortalDe,
  idDoProximo,
  type JanelaAgenda,
  type PaisAgenda,
  rotuloDia,
  textoCalendario,
} from "../lib/agenda.ts";

function escapar(valor: string): string {
  return valor
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function hojeBrasilia(agora: Date): string {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(agora);
  const ler = (tipo: Intl.DateTimeFormatPartTypes) =>
    partes.find((parte) => parte.type === tipo)?.value ?? "";
  return `${ler("year")}-${ler("month")}-${ler("day")}`;
}

function linha(evento: EventoAgenda, proximo: string | null): string {
  const marcas = [1, 2, 3]
    .map(
      (nivel) =>
        `<i class="${nivel <= evento.importancia ? "ag-on" : ""}"></i>`,
    )
    .join("");
  const rio = evento.horaRioBranco
    ? `<small class="ag-rio">${escapar(horaPortalDe(evento.horaRioBranco))}</small>`
    : "";
  return `<tr class="${evento.id === proximo ? "ag-proximo" : ""}" data-instante="${escapar(evento.instante ?? "")}">
    <td class="ag-hora"><time>${escapar(horaPortalDe(evento.hora))}</time>${rio}</td>
    <td class="ag-moeda"><span aria-hidden="true">${BANDEIRA[evento.moeda]}</span> <span>${evento.moeda}</span></td>
    <td class="ag-imp" aria-label="Importância ${evento.importancia} de 3">${marcas}</td>
    <td class="ag-nome">${escapar(evento.nome)}</td>
    <td class="ag-num">${escapar(textoCalendario(evento.atual))}</td>
    <td class="ag-num">${escapar(textoCalendario(evento.projecao))}</td>
    <td class="ag-num">${escapar(textoCalendario(evento.anterior))}</td>
  </tr>`;
}

function desenhar(
  corpo: HTMLElement,
  eventos: EventoAgenda[],
  agora: Date,
): void {
  if (eventos.length === 0) {
    corpo.innerHTML =
      '<tr class="ag-vazio"><td colspan="7">Nenhum evento neste período.</td></tr>';
    return;
  }
  const proximo = idDoProximo(eventos, agora);
  let dia = "";
  const partes: string[] = [];
  for (const evento of eventos) {
    if (evento.dia !== dia) {
      dia = evento.dia;
      partes.push(
        `<tr class="ag-dia"><th colspan="7">${escapar(rotuloDia(dia))}</th></tr>`,
      );
    }
    partes.push(linha(evento, proximo));
  }
  corpo.innerHTML = partes.join("");
}

export function iniciarAgenda(): void {
  const bruto = document.querySelector<HTMLScriptElement>("#agenda-dados");
  const corpo = document.querySelector<HTMLElement>("#agenda-corpo");
  if (!bruto?.textContent || !corpo) return;
  let eventos: EventoAgenda[] = [];
  try {
    eventos = JSON.parse(bruto.textContent) as EventoAgenda[];
  } catch {
    return;
  }
  const janelas = [
    ...document.querySelectorAll<HTMLButtonElement>("[data-janela]"),
  ];
  const paises = [
    ...document.querySelectorAll<HTMLButtonElement>("[data-pais]"),
  ];
  const pesos = [...document.querySelectorAll<HTMLButtonElement>("[data-imp]")];

  const aplicar = () => {
    const janela =
      (janelas.find((botao) => botao.getAttribute("aria-pressed") === "true")
        ?.dataset.janela as JanelaAgenda | undefined) ?? "hoje";
    const paisAtivos = paises
      .filter((botao) => botao.getAttribute("aria-pressed") !== "false")
      .map((botao) => botao.dataset.pais as PaisAgenda);
    const pesosAtivos = pesos
      .filter((botao) => botao.getAttribute("aria-pressed") !== "false")
      .map((botao) => Number(botao.dataset.imp));
    const agora = new Date();
    desenhar(
      corpo,
      filtrarAgenda(
        eventos,
        hojeBrasilia(agora),
        janela,
        paisAtivos,
        pesosAtivos,
      ),
      agora,
    );
  };

  for (const botao of janelas) {
    botao.addEventListener("click", () => {
      for (const outro of janelas) {
        outro.setAttribute("aria-pressed", outro === botao ? "true" : "false");
      }
      aplicar();
    });
  }
  for (const botao of [...paises, ...pesos]) {
    botao.addEventListener("click", () => {
      const ligado = botao.getAttribute("aria-pressed") !== "false";
      botao.setAttribute("aria-pressed", ligado ? "false" : "true");
      aplicar();
    });
  }

  void fetch("/api/agenda.json", { cache: "no-store" })
    .then((resposta) => (resposta.ok ? resposta.json() : null))
    .then((json: { eventos?: EventoAgenda[] } | null) => {
      if (!json?.eventos?.length) return;
      eventos = json.eventos;
      aplicar();
    })
    .catch(() => {
      /* a tabela já saiu com a coleta do build */
    });
}
