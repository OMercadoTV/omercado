import { describe, expect, it } from "vitest";
import { deveReduzir } from "../src/client/mini-player.ts";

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

  it("não reabre na mesma página depois de fechar", () => {
    expect(
      deveReduzir({ pronto: true, dispensado: true, visivel: false }),
    ).toBe(false);
  });
});
