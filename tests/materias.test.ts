import { describe, expect, it } from "vitest";
import { dentroDe48h } from "../src/utils/news-window.ts";

describe("janela do news-sitemap", () => {
  it("aceita matéria das últimas 48 horas", () => {
    const agora = new Date("2026-12-14T21:00:00Z");
    expect(dentroDe48h(new Date("2026-12-13T22:00:00Z"), agora)).toBe(true);
  });

  it("recusa matéria mais velha que 48 horas", () => {
    const agora = new Date("2026-12-14T21:00:00Z");
    expect(dentroDe48h(new Date("2026-12-12T20:00:00Z"), agora)).toBe(false);
  });

  it("aceita matéria marcada para mais tarde no mesmo dia em Brasília", () => {
    const agora = new Date("2026-12-14T21:00:00Z");
    expect(dentroDe48h(new Date("2026-12-14T23:00:00Z"), agora)).toBe(true);
  });

  it("recusa matéria do dia seguinte", () => {
    const agora = new Date("2026-12-14T21:00:00Z");
    expect(dentroDe48h(new Date("2026-12-15T12:00:00Z"), agora)).toBe(false);
  });
});
