import { describe, expect, it } from "vitest";
import { instrumentos } from "../src/config/markets.config.ts";
import { cotacaoYahooChart } from "../src/services/quotes.ts";

const ibov = instrumentos.find((item) => item.id === "ibov");

describe("índice na faixa", () => {
  const agora = new Date("2026-12-14T20:00:00Z");

  it("lê pontos e a variação do dia", () => {
    if (!ibov) throw new Error("ibov ausente");
    const quote = cotacaoYahooChart(
      ibov,
      {
        chart: {
          result: [
            {
              meta: {
                regularMarketPrice: 163550.44,
                regularMarketTime: 1797283080,
              },
              indicators: { quote: [{ close: [165174, 163550.44] }] },
            },
          ],
        },
      },
      agora,
    );
    expect(quote?.preco).toBe(163550.44);
    expect(quote?.variacaoPercentual).toBeCloseTo(
      ((163550.44 - 165174) / 165174) * 100,
      4,
    );
    expect(quote?.grupo).toBe("indice");
  });

  it("não devolve número quando a resposta vem vazia", () => {
    if (!ibov) throw new Error("ibov ausente");
    expect(
      cotacaoYahooChart(ibov, { chart: { result: [] } }, agora),
    ).toBeNull();
    expect(cotacaoYahooChart(ibov, null, agora)).toBeNull();
  });
});
