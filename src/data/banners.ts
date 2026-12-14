export type EspacoBanner = "topo" | "lateral" | "meio" | "rodape";

export interface Banner {
  id: string;
  espaco: EspacoBanner;
  anunciante: string;
  href: string;
  imagem: string | null;
  alt: string;
  inicio: string;
  fim: string;
  exemplo: boolean;
}

/** Peças de exemplo. O rótulo "exemplo" fica visível. Não são anunciantes reais. */
export const banners: Banner[] = [
  {
    id: "exemplo-topo-1",
    espaco: "topo",
    anunciante: "Anunciante exemplo",
    href: "https://omercado.tv/anuncie",
    imagem: null,
    alt: "Espaço de exemplo 970x90",
    inicio: "2026-01-01",
    fim: "2026-12-31",
    exemplo: true,
  },
  {
    id: "exemplo-topo-2",
    espaco: "topo",
    anunciante: "Anunciante exemplo 2",
    href: "https://omercado.tv/anuncie",
    imagem: null,
    alt: "Segundo espaço de exemplo 970x90",
    inicio: "2026-01-01",
    fim: "2026-12-31",
    exemplo: true,
  },
  {
    id: "exemplo-lateral",
    espaco: "lateral",
    anunciante: "Anunciante exemplo",
    href: "https://omercado.tv/anuncie",
    imagem: null,
    alt: "Espaço de exemplo 300x250",
    inicio: "2026-01-01",
    fim: "2026-12-31",
    exemplo: true,
  },
  {
    id: "exemplo-meio",
    espaco: "meio",
    anunciante: "Anunciante exemplo",
    href: "https://omercado.tv/anuncie",
    imagem: null,
    alt: "Espaço de exemplo no meio da matéria",
    inicio: "2026-01-01",
    fim: "2026-12-31",
    exemplo: true,
  },
  {
    id: "exemplo-rodape",
    espaco: "rodape",
    anunciante: "Anunciante exemplo",
    href: "https://omercado.tv/anuncie",
    imagem: null,
    alt: "Espaço de exemplo no rodapé",
    inicio: "2026-01-01",
    fim: "2026-12-31",
    exemplo: true,
  },
];

export function bannersAtivos(
  espaco: EspacoBanner,
  agora = new Date(),
): Banner[] {
  const dia = agora.toISOString().slice(0, 10);
  return banners.filter(
    (item) => item.espaco === espaco && item.inicio <= dia && item.fim >= dia,
  );
}
