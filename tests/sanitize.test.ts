import { describe, expect, it } from "vitest";
import { sanitizeText, sanitizeUrl } from "../src/utils/sanitize.ts";

describe("sanitização", () => {
  it("remove script e tags e decodifica entidade", () => {
    expect(sanitizeText("<script>alert(1)</script>Olá <b>mundo</b>")).toBe(
      "Olá mundo",
    );
    expect(sanitizeText("A &amp; B")).toBe("A & B");
  });

  it("não deixa marcação que chegou codificada", () => {
    expect(sanitizeText("&lt;img src=x onerror=alert(1)&gt;")).toBe("");
    expect(sanitizeText("<img src=x onerror=alert(1)>")).toBe("");
  });

  it("tira pictograma do título", () => {
    expect(sanitizeText("🔴 Petróleo AO VIVO")).toBe("Petróleo AO VIVO");
  });

  it("recusa URL que não é http(s)", () => {
    expect(sanitizeUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeUrl("https://exemplo.com/a")).toBe("https://exemplo.com/a");
  });
});
