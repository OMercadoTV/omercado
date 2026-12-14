import { describe, expect, it } from "vitest";
import { urlParaHost } from "../src/utils/og.ts";

describe("prévia no workers.dev", () => {
  it("aponta a imagem para o host que está no ar", () => {
    expect(
      urlParaHost(
        "https://omercado.tv/images/og.png",
        "https://omercado.silentambitionclub.workers.dev",
      ),
    ).toBe("https://omercado.silentambitionclub.workers.dev/images/og.png");
  });

  it("mantém o domínio oficial quando a página já é a dele", () => {
    expect(
      urlParaHost("https://omercado.tv/images/og.png", "https://omercado.tv"),
    ).toBe("https://omercado.tv/images/og.png");
  });
});
