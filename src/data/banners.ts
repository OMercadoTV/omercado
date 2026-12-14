import dados from "./banners.json";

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

/** Peças editáveis em /admin. O rótulo "exemplo" fica visível. Não são anunciantes reais. */
export const banners: Banner[] = dados.banners as Banner[];

export function hrefDeBanner(href: string): boolean {
  return banners.some((item) => item.href === href);
}

export function bannersAtivos(
  espaco: EspacoBanner,
  agora = new Date(),
): Banner[] {
  const dia = agora.toISOString().slice(0, 10);
  return banners.filter(
    (item) => item.espaco === espaco && item.inicio <= dia && item.fim >= dia,
  );
}
