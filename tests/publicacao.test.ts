import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  CRONS_PUBLICACAO,
  ehCronPublicacao,
  horariosRioBranco,
  jaNoAr,
} from "../src/lib/publicacao.ts";

describe("matéria com data futura", () => {
  const agora = new Date("2026-12-14T16:00:00Z");

  it("fica fora do site até o horário", () => {
    expect(jaNoAr(new Date("2026-12-14T16:30:00Z"), agora)).toBe(false);
  });

  it("entra quando o pubDate já chegou", () => {
    expect(jaNoAr(new Date("2026-12-14T16:00:00Z"), agora)).toBe(true);
    expect(jaNoAr(new Date("2026-12-14T15:30:00Z"), agora)).toBe(true);
  });
});

describe("janela de Rio Branco", () => {
  it("dispara das 06:00 às 23:30 e não de madrugada", () => {
    const marcas = horariosRioBranco();
    expect(marcas[0]).toBe(6 * 60);
    expect(marcas[marcas.length - 1]).toBe(23 * 60 + 30);
    for (const minuto of marcas) {
      expect(minuto).toBeGreaterThanOrEqual(6 * 60);
      expect(minuto).toBeLessThanOrEqual(23 * 60 + 30);
    }
  });

  it("usa os crons gravados no wrangler", () => {
    const wrangler = JSON.parse(readFileSync("wrangler.jsonc", "utf8")) as {
      triggers: { crons: string[] };
    };
    for (const cron of CRONS_PUBLICACAO) {
      expect(ehCronPublicacao(cron)).toBe(true);
      expect(wrangler.triggers.crons).toContain(cron);
    }
    expect(ehCronPublicacao("*/5 * * * *")).toBe(false);
  });
});
