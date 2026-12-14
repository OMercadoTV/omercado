import { describe, expect, it } from "vitest";
import {
  formatBrasilia,
  parseBrasiliaLocal,
  parseFeedDate,
} from "../src/utils/timezone.ts";

describe("fuso de Brasília", () => {
  it("converte GMT para UTC-3", () => {
    const date = parseFeedDate("Mon, 14 Dec 2026 18:00:00 GMT");
    expect(date).not.toBeNull();
    const stamp = formatBrasilia(date as Date);
    expect(stamp.hora).toBe("15:00");
    expect(stamp.iso.startsWith("2026-12-14T15:00:00-03:00")).toBe(true);
  });

  it("preserva horário que já está em -03:00", () => {
    const date = parseFeedDate("2026-12-14T16:16:50-03:00");
    expect(formatBrasilia(date as Date).hora).toBe("16:16");
  });

  it("trata datetime sem fuso como UTC por padrão e como Brasília quando pedido", () => {
    expect(
      formatBrasilia(parseFeedDate("2026-12-14 16:08:05") as Date).hora,
    ).toBe("13:08");
    expect(
      formatBrasilia(
        parseFeedDate("2026-12-14 16:08:05", "America/Sao_Paulo") as Date,
      ).hora,
    ).toBe("16:08");
  });

  it("rejeita texto que não é data", () => {
    expect(parseFeedDate("amanhã")).toBeNull();
    expect(parseFeedDate("")).toBeNull();
  });

  it("lê o relógio local do Banco Central", () => {
    const date = parseBrasiliaLocal("2026-12-14 13:02:24.838967");
    expect(formatBrasilia(date as Date).hora).toBe("13:02");
  });
});
