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

interface NoticiaJson {
  titulo: string;
  resumo: string | null;
  fonte: string;
  url: string;
  publicadoEm: string;
  categoria: string;
  urgente: boolean;
}

const ROTULO: Record<string, string> = {
  ultimas: "Últimas",
  mercados: "Mercados",
  economia: "Economia",
  politica: "Política",
  internacional: "Internacional",
  criptomoedas: "Criptomoedas",
  investimentos: "Investimentos",
  negocios: "Negócios",
};

function hora(iso: string | null): string {
  return iso?.match(/T(\d{2}:\d{2})/)?.[1] ?? "";
}

function dataCurta(iso: string): string {
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/);
  if (!match) return "";
  return `${match[3]}/${match[2]} ${match[4]}`;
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

function artigo(item: NoticiaJson, denso: boolean): HTMLElement {
  const article = document.createElement("article");
  article.className = denso ? "border border-line p-3" : "py-2.5";
  const meta = document.createElement("p");
  meta.className =
    "flex flex-wrap items-center gap-x-2 text-[11px] uppercase tracking-wide text-muted";
  const time = document.createElement("time");
  time.dateTime = item.publicadoEm;
  time.textContent = dataCurta(item.publicadoEm);
  const categoria = document.createElement("span");
  categoria.textContent = ROTULO[item.categoria] ?? item.categoria;
  meta.append(time, categoria);
  if (item.urgente) {
    const selo = document.createElement("span");
    selo.className = "bg-live px-1 py-px text-[10px] font-bold text-white";
    selo.textContent = "Urgente";
    meta.append(selo);
  }
  const h3 = document.createElement("h3");
  h3.className = "mt-1 text-[15px] font-semibold leading-snug";
  const link = document.createElement("a");
  try {
    const url = new URL(item.url);
    if (url.protocol === "http:" || url.protocol === "https:") {
      link.href = url.toString();
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
  } catch {
    link.removeAttribute("href");
  }
  link.textContent = item.titulo;
  h3.append(link);
  const fonte = document.createElement("p");
  fonte.className = "mt-1 text-[11px] text-muted";
  fonte.textContent = item.fonte;
  article.append(meta, h3);
  if (item.resumo) {
    const resumo = document.createElement("p");
    resumo.className = "mt-1 text-[13px] leading-snug text-muted";
    resumo.textContent = item.resumo;
    article.append(resumo);
  }
  article.append(fonte);
  return article;
}

function aplicarNoticias(itens: NoticiaJson[]): void {
  for (const slot of document.querySelectorAll<HTMLElement>(
    "[data-news-slot]",
  )) {
    const nome = slot.dataset.newsSlot ?? "lista";
    const denso = slot.classList.contains("grid");
    const limite = Number(
      slot.dataset.newsLimit ?? (nome === "ultimas" ? 14 : 8),
    );
    const filtrados =
      nome === "lista" ||
      nome === "ultimas" ||
      nome === "principais" ||
      nome === "destaques"
        ? itens
        : itens.filter((item) => item.categoria === nome);
    const recorte =
      nome === "principais" || nome === "destaques"
        ? umPorCategoria(filtrados)
        : filtrados.slice(0, limite);
    slot.replaceChildren(...recorte.map((item) => artigo(item, denso)));
  }
}

function umPorCategoria(itens: NoticiaJson[]): NoticiaJson[] {
  const vistos = new Set<string>();
  const saida: NoticiaJson[] = [];
  for (const item of itens) {
    if (vistos.has(item.categoria)) continue;
    vistos.add(item.categoria);
    saida.push(item);
  }
  return saida;
}

async function ciclo(): Promise<void> {
  if (document.hidden) return;
  try {
    const resposta = await fetch("/api/home.json", { cache: "no-store" });
    if (!resposta.ok) throw new Error(String(resposta.status));
    const dados = (await resposta.json()) as {
      cotacoes?: { itens?: CotacaoJson[]; geradoEm?: string };
      noticias?: { itens?: NoticiaJson[]; geradoEm?: string };
    };
    if (dados.cotacoes?.itens) aplicarCotacoes(dados.cotacoes.itens);
    if (dados.noticias?.itens) aplicarNoticias(dados.noticias.itens);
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
          noticias?: { itens?: NoticiaJson[] };
        };
      };
      if (cache.dados?.cotacoes?.itens)
        aplicarCotacoes(cache.dados.cotacoes.itens);
      if (cache.dados?.noticias?.itens)
        aplicarNoticias(cache.dados.noticias.itens);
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
