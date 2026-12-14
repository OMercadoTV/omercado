import { describe, expect, it } from "vitest";
import { channels } from "../src/config/channels.config.ts";
import { live } from "../src/data/portal.ts";
import { resolverCanal } from "../src/services/live.ts";

describe("canais da TV", () => {
  it("deixa só o petróleo ativo, como canal 1", () => {
    const ativos = channels.filter((canal) => canal.habilitado);
    expect(ativos.map((canal) => canal.id)).toEqual(["petroleo"]);
    expect(ativos[0]?.numero).toBe(1);
    const espera = channels.filter((canal) => !canal.habilitado);
    expect(espera.map((canal) => canal.id)).toEqual(["omercado", "bitcoin"]);
    for (const canal of espera) {
      expect(resolverCanal(canal, live).videoId).toBeNull();
    }
  });

  it("abre a live de petróleo no player", () => {
    const petroleo = channels.find((canal) => canal.id === "petroleo");
    if (!petroleo) throw new Error("canal de petróleo ausente");
    const playback = resolverCanal(petroleo, live);
    expect(playback.videoId).toBe("m7zcRfHuxyI");
    expect(playback.aoVivo).toBe(true);
  });
});
