import { describe, expect, it } from "vitest";
import { hrefDeBanner } from "../src/data/banners.ts";

describe("destino de banner", () => {
  it("aceita o link de exemplo publicado no JSON", () => {
    expect(hrefDeBanner("https://omercado.tv/anuncie")).toBe(true);
  });

  it("recusa um destino que não está na lista", () => {
    expect(hrefDeBanner("https://example.com/oferta")).toBe(false);
  });
});
