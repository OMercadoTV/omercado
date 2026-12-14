import { describe, expect, it } from "vitest";
import { parseFeed } from "../src/utils/rss.ts";

describe("rss", () => {
  it("lê item RSS e ignora o que passa do limite", () => {
    const xml = `<?xml version="1.0"?><rss><channel>
      <item><title><![CDATA[Selic &amp; câmbio]]></title><link>https://exemplo.com/a</link><pubDate>Mon, 14 Dec 2026 15:00:00 -0300</pubDate><description><![CDATA[<p>Resumo <b>curto</b></p>]]></description><category>Economia</category></item>
      <item><title>Segundo</title><link>https://exemplo.com/b</link><pubDate>Mon, 14 Dec 2026 14:00:00 -0300</pubDate></item>
    </channel></rss>`;
    const itens = parseFeed(xml, 1);
    expect(itens).toHaveLength(1);
    expect(itens[0]?.title).toContain("Selic");
    expect(itens[0]?.link).toBe("https://exemplo.com/a");
    expect(itens[0]?.categories).toEqual(["Economia"]);
  });

  it("lê o link do Atom", () => {
    const xml = `<feed><entry><title>Petróleo AO VIVO</title><link rel="alternate" href="https://www.youtube.com/watch?v=m7zcRfHuxyI"/><published>2026-11-02T23:09:15+00:00</published></entry></feed>`;
    const itens = parseFeed(xml, 3);
    expect(itens[0]?.link).toContain("m7zcRfHuxyI");
  });
});
