export type FormatoAnuncio =
  "970x250" | "970x90" | "728x90" | "300x250" | "300x600" | "320x100";

export interface AdSlot {
  id: string;
  formato: FormatoAnuncio;
  posicao: string;
  anunciante: string | null;
  imagem: string | null;
  href: string | null;
  rotulo: string | null;
}

/**
 * Espaço sem anunciante não é desenhado. Preencha anunciante, imagem e href
 * no mesmo commit em que a peça entrar. Não há preço nem audiência inventados.
 */
export const adSlots: AdSlot[] = [
  {
    id: "home-topo",
    formato: "970x90",
    posicao: "home, abaixo da TV",
    anunciante: null,
    imagem: null,
    href: null,
    rotulo: null,
  },
  {
    id: "home-meio",
    formato: "970x250",
    posicao: "home, entre editorias",
    anunciante: null,
    imagem: null,
    href: null,
    rotulo: null,
  },
  {
    id: "home-lateral",
    formato: "300x250",
    posicao: "home, coluna",
    anunciante: null,
    imagem: null,
    href: null,
    rotulo: null,
  },
  {
    id: "mercados",
    formato: "728x90",
    posicao: "mercados",
    anunciante: null,
    imagem: null,
    href: null,
    rotulo: null,
  },
  {
    id: "noticia",
    formato: "300x600",
    posicao: "lista de notícias",
    anunciante: null,
    imagem: null,
    href: null,
    rotulo: null,
  },
  {
    id: "mobile-rodape",
    formato: "320x100",
    posicao: "mobile, antes do rodapé",
    anunciante: null,
    imagem: null,
    href: null,
    rotulo: null,
  },
];

export function anuncioAtivo(id: string): AdSlot | null {
  const slot = adSlots.find((item) => item.id === id);
  if (!slot?.anunciante || !slot.imagem || !slot.href) return null;
  return slot;
}
