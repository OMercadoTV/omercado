import { describe, expect, it } from "vitest";
import {
  URL_CANONICA,
  URL_PREVIEW,
  urlParaHost,
  urlPorBranch,
  urlPublica,
} from "../src/utils/og.ts";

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

describe("host do build", () => {
  it("usa o preview na develop e o domínio na main", () => {
    expect(urlPorBranch("develop")).toBe(URL_PREVIEW);
    expect(urlPorBranch("main")).toBe(URL_CANONICA);
    expect(urlPorBranch(undefined)).toBe(URL_CANONICA);
  });

  it("aceita SITE_URL por cima da branch", () => {
    expect(
      urlPublica({
        WORKERS_CI_BRANCH: "develop",
        SITE_URL: "https://exemplo.test/",
      }),
    ).toBe("https://exemplo.test");
    expect(urlPublica({ WORKERS_CI_BRANCH: "develop" })).toBe(URL_PREVIEW);
    expect(urlPublica({ GITHUB_REF_NAME: "main" })).toBe(URL_CANONICA);
  });
});
