import { describe, expect, it } from "vitest";
import { foiAtualizada, jaNoAr } from "../src/lib/publicacao.ts";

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

describe("atualização visível", () => {
  const pub = new Date("2026-12-14T11:00:00Z");

  it("some quando não há data, é a mesma ou cabe em 30 minutos", () => {
    expect(foiAtualizada(pub, undefined)).toBe(false);
    expect(foiAtualizada(pub, null)).toBe(false);
    expect(foiAtualizada(pub, pub)).toBe(false);
    expect(foiAtualizada(pub, new Date("2026-12-14T11:30:00Z"))).toBe(false);
  });

  it("aparece quando a revisão passa de 30 minutos", () => {
    expect(foiAtualizada(pub, new Date("2026-12-14T11:31:00Z"))).toBe(true);
  });
});
