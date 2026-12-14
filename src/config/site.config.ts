/**
 * Domínio definitivo. Ainda não foi comprado nem apontado na Cloudflare:
 * o wrangler.jsonc não tem rota nem custom domain. Canonical, sitemap,
 * RSS, Open Graph e JSON-LD usam este valor.
 */
export const site = {
  nome: "O Mercado TV",
  nomeCurto: "O Mercado",
  slogan: "O Brasil em pauta. O mercado em foco.",
  descricao:
    "Portal brasileiro de notícias financeiras com TV ao vivo. Manchetes, cotações e a programação do canal O Mercado TV.",
  url: "https://omercado.tv",
  idioma: "pt-BR",
  localeOg: "pt_BR",
  fuso: "America/Sao_Paulo",
  /** Vazio de propósito: não inventar e-mail. A página de contato esconde o formulário. */
  contatoEmail: "",
  comercialEmail: "",
  youtube: "https://www.youtube.com/@OMercadoTV",
  youtubeChannelId: "UCbtfOP488HF3TZtYUhJSXIw",
} as const;
