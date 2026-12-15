import { urlPublica } from "../utils/og.ts";

/**
 * Host das URLs absolutas (canonical, sitemap, RSS, Open Graph, JSON-LD).
 * O build de develop usa o preview que já responde. O de main usa omercado.tv.
 * SITE_URL na hora do build substitui os dois. O wrangler.jsonc não tem rota.
 */
export const site = {
  nome: "O Mercado TV",
  nomeCurto: "O Mercado",
  slogan: "O Brasil em pauta. O mercado em foco.",
  descricao:
    "Portal brasileiro de notícias financeiras com TV ao vivo. Manchetes, cotações e a programação do canal O Mercado TV.",
  url: urlPublica(process.env),
  idioma: "pt-BR",
  localeOg: "pt_BR",
  fuso: "America/Sao_Paulo",
  /** Vazio de propósito: não inventar e-mail. A página de contato esconde o formulário. */
  contatoEmail: "",
  comercialEmail: "",
  youtube: "https://www.youtube.com/@OMercadoTV",
  youtubeChannelId: "UCbtfOP488HF3TZtYUhJSXIw",
} as const;
