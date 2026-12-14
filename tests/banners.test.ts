import { describe, expect, it } from "vitest";
import {
  type Banner,
  hrefDeBanner,
  selecionarBanners,
} from "../src/data/banners.ts";

const peca: Banner = {
  id: "vellora-topo",
  espaco: "topo",
  anunciante: "Vellora Wallet",
  href: "https://appvellora.com/",
  imagem: null,
  alt: "Publicidade da Vellora Wallet",
  inicio: "2026-01-01",
  fim: "2027-12-31",
  exemplo: true,
  ativo: true,
  formato: "728x90",
  marca: "vellora",
  frases: ["Vellora Wallet"],
};

describe("destino de banner", () => {
  it("aceita o link de exemplo publicado no JSON", () => {
    expect(hrefDeBanner("https://omercado.tv/anuncie")).toBe(true);
    expect(hrefDeBanner("https://appvellora.com/")).toBe(true);
    expect(hrefDeBanner("https://bingx.com/")).toBe(true);
  });

  it("recusa um destino que não está na lista", () => {
    expect(hrefDeBanner("https://example.com/oferta")).toBe(false);
  });
});

describe("exemplos de cripto", () => {
  const agora = new Date("2026-12-14T12:00:00Z");

  it("mostra a peça quando a flag está ligada", () => {
    const itens = selecionarBanners([peca], "topo", agora, true, "728x90");
    expect(itens.map((item) => item.id)).toEqual(["vellora-topo"]);
  });

  it("some quando a flag ou o ativo desligam", () => {
    expect(selecionarBanners([peca], "topo", agora, false)).toEqual([]);
    expect(
      selecionarBanners([{ ...peca, ativo: false }], "topo", agora, true),
    ).toEqual([]);
  });
});
