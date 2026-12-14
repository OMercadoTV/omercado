import { formatPercentual, formatPreco } from "../utils/format.ts";

interface CotacaoJson {
  id: string;
  preco: number | null;
  variacaoPercentual: number | null;
  decimais: number;
  horaDaFonte: string | null;
  horaDaColeta: string | null;
  status: string;
}

function hora(iso: string | null): string {
  return iso?.match(/T(\d{2}:\d{2})/)?.[1] ?? "";
}

function aplicarCotacoes(itens: CotacaoJson[]): void {
  for (const item of itens) {
    for (const root of document.querySelectorAll<HTMLElement>(
      `[data-quote="${item.id}"]`,
    )) {
      const preco = root.querySelector<HTMLElement>("[data-field=preco]");
      const variacao = root.querySelector<HTMLElement>("[data-field=var]");
      const relogio = root.querySelector<HTMLElement>("[data-field=hora]");
      const status = root.querySelector<HTMLElement>("[data-field=status]");
      if (item.preco === null && root.dataset.grupo === "indice") {
        root.hidden = true;
        continue;
      }
      root.hidden = false;
      if (preco)
        preco.textContent =
          item.preco === null
            ? "indisponível"
            : formatPreco(item.preco, item.decimais);
      if (variacao) {
        if (item.variacaoPercentual === null) variacao.textContent = "";
        else {
          const seta =
            item.variacaoPercentual < 0
              ? "↓"
              : item.variacaoPercentual > 0
                ? "↑"
                : "→";
          variacao.textContent = `${seta} ${formatPercentual(item.variacaoPercentual)}`;
        }
      }
      if (relogio)
        relogio.textContent = hora(item.horaDaFonte ?? item.horaDaColeta);
      if (status) {
        status.textContent =
          item.status === "ok"
            ? ""
            : item.status === "fechamento"
              ? "fechamento"
              : item.status === "atrasado"
                ? "atrasado"
                : "indisponível";
      }
    }
  }
}

async function ciclo(): Promise<void> {
  if (document.hidden) return;
  try {
    const resposta = await fetch("/api/home.json", { cache: "no-store" });
    if (!resposta.ok) throw new Error(String(resposta.status));
    const dados = (await resposta.json()) as {
      cotacoes?: { itens?: CotacaoJson[]; geradoEm?: string };
    };
    if (dados.cotacoes?.itens) aplicarCotacoes(dados.cotacoes.itens);
    const selo = document.querySelector<HTMLElement>("[data-quotes-updated]");
    if (selo && dados.cotacoes?.geradoEm) {
      const horaColeta = dados.cotacoes.geradoEm.slice(11, 16);
      selo.dataset.hora = horaColeta;
    }
    try {
      localStorage.setItem(
        "omercado-home",
        JSON.stringify({ salvoEm: Date.now(), dados }),
      );
    } catch {
      /* segue sem cache local */
    }
  } catch {
    try {
      const salvo = localStorage.getItem("omercado-home");
      if (!salvo) return;
      const cache = JSON.parse(salvo) as {
        dados?: {
          cotacoes?: { itens?: CotacaoJson[] };
        };
      };
      if (cache.dados?.cotacoes?.itens)
        aplicarCotacoes(cache.dados.cotacoes.itens);
    } catch {
      /* a página continua com o HTML da última coleta embutida */
    }
  }
}

export function iniciarAtualizacao(): void {
  const tick = () => {
    if (!document.hidden) void ciclo();
  };
  window.setInterval(tick, 60_000);
  document.addEventListener("visibilitychange", tick);
}
