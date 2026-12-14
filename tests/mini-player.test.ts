import { describe, expect, it } from "vitest";
import { deveReduzir, slotVisivel } from "../src/client/mini-player.ts";

describe("player reduzido", () => {
  it("só reduz depois que a live carregou e saiu da tela", () => {
    expect(
      deveReduzir({ pronto: false, dispensado: false, visivel: false }),
    ).toBe(false);
    expect(
      deveReduzir({ pronto: true, dispensado: false, visivel: true }),
    ).toBe(false);
    expect(
      deveReduzir({ pronto: true, dispensado: false, visivel: false }),
    ).toBe(true);
  });

  it("não reabre enquanto o espaço original está fora da tela", () => {
    expect(
      deveReduzir({ pronto: true, dispensado: true, visivel: false }),
    ).toBe(false);
  });

  it("trata 40% do espaço original como volta ao topo", () => {
    const base = {
      intersectionRect: { height: 200 },
      boundingClientRect: { height: 500 },
      rootBounds: { height: 800 },
    };
    expect(slotVisivel({ ...base, intersectionRatio: 0.4 })).toBe(true);
    expect(slotVisivel({ ...base, intersectionRatio: 0.2 })).toBe(false);
  });
});
