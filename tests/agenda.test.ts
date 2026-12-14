import { describe, expect, it } from "vitest";
import calendario from "../src/data/calendario-oficial.json";
import {
  eventosFomc,
  filtrarJanela,
  proximos,
  somarDias,
} from "../src/lib/agenda.ts";

const eventos = eventosFomc(calendario.fomc.reunioes, calendario.fomc.fonte);

describe("agenda oficial", () => {
  it("não inventa horário, anterior, projeção nem atual", () => {
    for (const evento of eventos) {
      expect(evento.hora).toBeNull();
      expect(evento.anterior).toBeNull();
      expect(evento.projecao).toBeNull();
      expect(evento.atual).toBeNull();
      expect(evento.importancia).toBe(3);
      expect(evento.pais).toBe("EUA");
    }
  });

  it("deixa a semana de 14/12/2026 vazia e aponta o FOMC seguinte", () => {
    expect(filtrarJanela(eventos, "2026-12-14", "hoje")).toEqual([]);
    expect(filtrarJanela(eventos, "2026-12-14", "amanha")).toEqual([]);
    expect(filtrarJanela(eventos, "2026-12-14", "semana")).toEqual([]);
    expect(proximos(eventos, "2026-12-14")[0]?.dia).toBe("2027-01-27");
  });

  it("entra na janela do dia do comunicado", () => {
    expect(
      filtrarJanela(eventos, "2027-01-27", "hoje").map((e) => e.dia),
    ).toEqual(["2027-01-27"]);
    expect(somarDias("2026-12-14", 1)).toBe("2026-12-15");
  });

  it("não traz datas de Copom", () => {
    expect(calendario.copom.reunioes).toEqual([]);
  });
});
