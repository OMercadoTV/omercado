import type { Banner } from "../data/banners.ts";

export function htmlAnuncio(item: Banner): string {
  const frases = item.frases?.length ? item.frases : [item.anunciante];
  const formato = item.formato ?? "728x90";
  const marca = item.marca ?? "geral";
  const rotulo = item.exemplo ? "Publicidade · exemplo" : "Publicidade";
  const quadros = frases
    .map((frase) => `<span class="om-ad-frame">${escapar(frase)}</span>`)
    .join("");
  const destino = `/api/clique?id=${encodeURIComponent(item.id)}&to=${encodeURIComponent(item.href)}`;
  return `<aside class="mt-anuncio" aria-label="Publicidade"><a class="om-ad-link" href="${destino}" rel="sponsored noopener"><span class="om-ad om-ad-${formato} om-ad-${marca}"><span class="om-ad-tag">${rotulo}</span><span class="om-ad-frames">${quadros}</span></span></a></aside>`;
}

function escapar(valor: string): string {
  return valor
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Onde encaixar anúncio entre blocos do texto. Nunca dentro de lista ou tabela. */
export function posicoesAnuncio(paragrafos: number[]): number[] {
  if (paragrafos.length < 3) return [];
  const meio = (paragrafos[2] ?? 0) + 1;
  const saida = [meio];
  if (paragrafos.length >= 6) {
    const fim = paragrafos[paragrafos.length - 1] ?? meio;
    if (fim > meio) saida.push(fim);
  }
  return saida;
}

const VAZIOS = new Set(["br", "hr", "img", "wbr", "source"]);

interface Trecho {
  tag: string;
  inicio: number;
  fim: number;
}

function trechosDeTopo(html: string): Trecho[] {
  const saida: Trecho[] = [];
  const re = /<\/?([a-zA-Z0-9]+)(\s[^>]*?)?\s*\/?>/g;
  const pilha: { tag: string; inicio: number }[] = [];
  for (const match of html.matchAll(re)) {
    const bruto = match[0];
    const tag = (match[1] ?? "").toLowerCase();
    const inicio = match.index ?? 0;
    if (bruto.startsWith("</")) {
      const aberto = pilha.pop();
      if (pilha.length === 0 && aberto) {
        saida.push({
          tag: aberto.tag,
          inicio: aberto.inicio,
          fim: inicio + bruto.length,
        });
      }
      continue;
    }
    if (VAZIOS.has(tag) || bruto.endsWith("/>")) continue;
    pilha.push({ tag, inicio });
  }
  return saida;
}

function aplicar(
  html: string,
  cortes: { indice: number; html: string }[],
): string {
  let texto = html;
  for (const corte of [...cortes].sort((a, b) => b.indice - a.indice)) {
    texto =
      texto.slice(0, corte.indice) + corte.html + texto.slice(corte.indice);
  }
  return texto;
}

export function montarMateria(html: string, anuncios: string[]): string {
  const originais = trechosDeTopo(html);
  const classes: { indice: number; html: string; remove: number }[] = [];
  for (const trecho of originais) {
    if (trecho.tag !== "p") continue;
    const miolo = html.slice(trecho.inicio, trecho.fim).replace(/<[^>]+>/g, "");
    if (!miolo.trimStart().startsWith("Com informações")) continue;
    const fecha = html.indexOf(">", trecho.inicio);
    classes.push({
      indice: trecho.inicio,
      remove: fecha + 1 - trecho.inicio,
      html: '<p class="mt-fontes">',
    });
  }
  let texto = html;
  for (const classe of [...classes].sort((a, b) => b.indice - a.indice)) {
    texto =
      texto.slice(0, classe.indice) +
      classe.html +
      texto.slice(classe.indice + classe.remove);
  }

  const comClasse = trechosDeTopo(texto);
  const tabelas = comClasse
    .filter((trecho) => trecho.tag === "table")
    .flatMap((trecho) => [
      { indice: trecho.inicio, html: '<div class="mt-tabela">' },
      { indice: trecho.fim, html: "</div>" },
    ]);
  texto = aplicar(texto, tabelas);

  const blocos = trechosDeTopo(texto);
  const paragrafos = blocos.flatMap((trecho, index) =>
    trecho.tag === "p" ? [index] : [],
  );
  const pontos = posicoesAnuncio(paragrafos);
  const insercoes = pontos.flatMap((ponto, ordem) => {
    const peca = anuncios[ordem] ?? anuncios[0];
    if (!peca) return [];
    let indice =
      ponto >= blocos.length
        ? texto.length
        : (blocos[ponto]?.inicio ?? texto.length);
    if (ordem === pontos.length - 1 && ordem > 0) {
      const regra = texto.lastIndexOf("<hr", indice);
      const anterior = blocos[ponto - 1]?.fim ?? 0;
      if (regra >= anterior && regra < indice) indice = regra;
    }
    return [{ indice, html: peca }];
  });
  return aplicar(texto, insercoes);
}
