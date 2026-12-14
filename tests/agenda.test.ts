import { describe, expect, it } from "vitest";
import calendario from "../src/data/calendario-oficial.json";
import {
  eventosCopom,
  eventosFomc,
  eventosIbge,
  filtrarJanela,
  proximos,
  somarDias,
} from "../src/lib/agenda.ts";

const eventos = [
  ...eventosFomc(calendario.fomc.reunioes, calendario.fomc.fonte),
  ...eventosCopom(calendario.copom.reunioes, calendario.copom.fonte),
  ...eventosIbge(calendario.ibge.eventos, calendario.ibge.fonte),
];

describe("agenda oficial", () => {
  it("não inventa anterior, projeção nem atual", () => {
    for (const evento of eventos) {
      expect(evento.anterior).toBeNull();
      expect(evento.projecao).toBeNull();
      expect(evento.atual).toBeNull();
    }
  });

  it("traz Copom e IPCA lidos das APIs oficiais", () => {
    expect(calendario.copom.reunioes).toContainEqual({
      inicio: "2026-12-08",
      fim: "2026-12-09",
    });
    expect(calendario.copom.reunioes).toContainEqual({
      inicio: "2027-01-26",
      fim: "2027-01-27",
    });
    expect(
      calendario.ibge.eventos.some(
        (item) => item.dia === "2026-12-11" && item.nome === "IPCA",
      ),
    ).toBe(true);
  });

  it("deixa a semana de 14/12/2026 vazia e aponta a PNAD seguinte", () => {
    expect(filtrarJanela(eventos, "2026-12-14", "semana")).toEqual([]);
    expect(proximos(eventos, "2026-12-14")[0]?.dia).toBe("2026-12-29");
    expect(somarDias("2026-12-14", 6)).toBe("2026-12-20");
  });

  it("marca o horário do IBGE e deixa o do Copom em branco", () => {
    const ipca = eventos.find((item) => item.id.startsWith("ipca-2026-12-11"));
    const copom = eventos.find((item) => item.id === "copom-2026-12-09");
    expect(ipca?.hora).toBe("12:00");
    expect(copom?.hora).toBeNull();
  });
});
