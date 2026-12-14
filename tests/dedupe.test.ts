import { describe, expect, it } from "vitest";
import type { NewsItem } from "../src/types/index.ts";
import {
  dedupeNews,
  mergeNewsBySource,
  normalizeTitle,
  normalizeUrl,
} from "../src/utils/dedupe.ts";

function item(
  parcial: Partial<NewsItem> &
    Pick<NewsItem, "id" | "titulo" | "url" | "fonteId">,
): NewsItem {
  return {
    resumo: null,
    fonte: parcial.fonteId,
    publicadoEm: "2026-12-14T12:00:00-03:00",
    coletadoEm: "2026-12-14T12:05:00-03:00",
    categoria: "economia",
    tags: [],
    urgente: false,
    ...parcial,
  };
}

describe("dedupe", () => {
  it("junta a mesma URL com rastreamento diferente", () => {
    expect(normalizeUrl("https://Exemplo.com/a/?utm_source=rss&id=1")).toBe(
      "https://exemplo.com/a?id=1",
    );
  });

  it("ignora acento e pontuação no título", () => {
    expect(normalizeTitle("Ação sobe, e muito!")).toBe("acao sobe e muito");
  });

  it("fica com a manchete mais nova quando o título é o mesmo", () => {
    const itens = dedupeNews([
      item({
        id: "1",
        titulo: "Selic permanece em 13,75% ao ano nesta quarta",
        url: "https://a.example/1",
        fonteId: "a",
        publicadoEm: "2026-12-14T10:00:00-03:00",
      }),
      item({
        id: "2",
        titulo: "Selic permanece em 13,75% ao ano nesta quarta",
        url: "https://b.example/2",
        fonteId: "b",
        publicadoEm: "2026-12-14T15:00:00-03:00",
      }),
    ]);
    expect(itens).toHaveLength(1);
    expect(itens[0]?.id).toBe("2");
  });

  it("mantém os itens da fonte que falhou", () => {
    const anterior = [
      item({
        id: "velho",
        titulo: "BC publica comunicado sobre câmbio hoje",
        url: "https://bcb.example/1",
        fonteId: "bcb",
      }),
    ];
    const novo = [
      item({
        id: "novo",
        titulo: "Dólar opera em alta nesta tarde de quarta",
        url: "https://g1.example/2",
        fonteId: "g1",
      }),
    ];
    const juntos = mergeNewsBySource(anterior, novo, [
      { id: "bcb", ok: false },
      { id: "g1", ok: true },
    ]);
    expect(juntos.map((entry) => entry.id).sort()).toEqual(["novo", "velho"]);
  });
});
