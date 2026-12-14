import { describe, expect, it } from "vitest";
import { jaNoAr } from "../src/lib/publicacao.ts";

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
