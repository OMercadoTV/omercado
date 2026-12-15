import { describe, expect, it } from "vitest";
import {
  eventoCopom,
  eventoForex,
  eventoIbge,
  filtrarAgenda,
  idDoProximo,
  intervaloDaJanela,
  montarAgenda,
  textoCalendario,
  traduzirEvento,
} from "../src/lib/agenda.ts";

const ppi = {
  title: "PPI m/m",
  country: "USD",
  date: "2026-12-15T08:30:00-05:00",
  impact: "High",
  forecast: "-0.1%",
  previous: "0.3%",
};

describe("calendário econômico", () => {
  it("traduz o nome e não inventa o valor atual", () => {
    const evento = eventoForex(ppi);
    expect(evento?.nome).toBe("PPI, mensal");
    expect(evento?.atual).toBeNull();
    expect(evento?.projecao).toBe("-0.1%");
    expect(evento?.anterior).toBe("0.3%");
    expect(textoCalendario(evento?.projecao)).toBe("-0,1%");
    expect(textoCalendario("")).toBe("—");
  });

  it("mostra Brasília e Rio Branco a partir do horário da fonte", () => {
    const evento = eventoForex(ppi);
    expect(evento?.dia).toBe("2026-12-15");
    expect(evento?.hora).toBe("10:30");
    expect(evento?.horaRioBranco).toBe("08:30");
    expect(evento?.pais).toBe("EUA");
    expect(evento?.importancia).toBe(3);
  });

  it("ignora país de fora da lista e importância desconhecida", () => {
    expect(eventoForex({ ...ppi, country: "CAD" })).toBeNull();
    expect(eventoForex({ ...ppi, impact: "Holiday" })).toBeNull();
    expect(traduzirEvento("Retail Sales m/m")).toBe("Vendas no varejo, mensal");
  });

  it("lê IPCA do IBGE e deixa projeção em branco", () => {
    const evento = eventoIbge({
      titulo: "Índice Nacional de Preços ao Consumidor Amplo",
      data_divulgacao: "11/12/2026 12:00:00",
    });
    expect(evento?.nome).toBe("IPCA");
    expect(evento?.dia).toBe("2026-12-11");
    expect(evento?.hora).toBe("12:00");
    expect(evento?.horaRioBranco).toBe("10:00");
    expect(evento?.projecao).toBeNull();
    expect(evento?.atual).toBeNull();
    expect(
      eventoIbge({
        titulo: "Base Cartográfica Contínua",
        data_divulgacao: "11/12/2026 12:00:00",
      }),
    ).toBeNull();
  });

  it("não inventa horário de Copom", () => {
    const evento = eventoCopom("2027-01-27");
    expect(evento?.hora).toBeNull();
    expect(evento?.instante).toBeNull();
    expect(evento?.atual).toBeNull();
  });

  it("separa ontem, hoje e a próxima semana", () => {
    const eventos = montarAgenda(
      [
        ppi,
        {
          ...ppi,
          title: "CPI y/y",
          date: "2026-12-14T08:30:00-05:00",
          impact: "Low",
        },
        {
          ...ppi,
          title: "Retail Sales m/m",
          country: "GBP",
          date: "2026-12-23T02:00:00-05:00",
          impact: "Medium",
        },
      ],
      [
        {
          titulo: "Índice Nacional de Preços ao Consumidor Amplo 15",
          data_divulgacao: "23/12/2026 12:00:00",
        },
      ],
      ["2027-01-27"],
      "2026-12-15",
    );
    expect(
      filtrarAgenda(eventos, "2026-12-15", "hoje", ["EUA"], [3]).map(
        (item) => item.nome,
      ),
    ).toEqual(["PPI, mensal"]);
    expect(
      filtrarAgenda(
        eventos,
        "2026-12-15",
        "ontem",
        ["EUA", "Brasil"],
        [1, 2, 3],
      ),
    ).toHaveLength(1);
    expect(
      filtrarAgenda(
        eventos,
        "2026-12-15",
        "proxima",
        ["Brasil", "Reino Unido"],
        [2, 3],
      ).map((item) => item.nome),
    ).toEqual(["Vendas no varejo, mensal", "IPCA-15"]);
    expect(
      filtrarAgenda(eventos, "2026-12-15", "semana", ["Brasil"], [3]),
    ).toEqual([]);
    expect(intervaloDaJanela("2026-12-15", "semana")).toEqual({
      de: "2026-12-14",
      ate: "2026-12-20",
    });
  });

  it("destaca só o próximo evento que ainda não aconteceu", () => {
    const eventos = montarAgenda([ppi], [], [], "2026-12-15");
    expect(idDoProximo(eventos, new Date("2026-12-15T12:00:00Z"))).toBe(
      eventos[0]?.id,
    );
    expect(idDoProximo(eventos, new Date("2026-12-15T16:00:00Z"))).toBeNull();
  });
});
