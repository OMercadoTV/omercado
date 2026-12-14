import { describe, expect, it } from "vitest";
import { montarMateria, posicoesAnuncio } from "../src/lib/anuncio-materia.ts";

describe("anúncio na matéria", () => {
  it("não entra em texto curto", () => {
    expect(posicoesAnuncio([0, 2])).toEqual([]);
  });

  it("entra depois do terceiro parágrafo", () => {
    expect(posicoesAnuncio([0, 2, 4, 6])).toEqual([5]);
  });

  it("repete perto do fim quando o texto é longo", () => {
    expect(posicoesAnuncio([0, 2, 4, 6, 8, 10])).toEqual([5, 10]);
  });

  it("coloca o anúncio depois do terceiro parágrafo e fora da lista", () => {
    const html =
      "<p>um</p><p>dois</p><ul><li><p>dentro</p></li></ul><p>tres</p><p>quatro</p>";
    const saida = montarMateria(html, ["<aside>ad</aside>"]);
    expect(saida.indexOf("<aside>ad</aside>")).toBeGreaterThan(
      saida.indexOf("<p>tres</p>"),
    );
    expect(saida.indexOf("<aside>ad</aside>")).toBeLessThan(
      saida.indexOf("<p>quatro</p>"),
    );
    expect(saida).not.toContain("<li><aside>");
  });
});
