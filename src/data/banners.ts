import dados from "./banners.json";

export type EspacoBanner = "topo" | "lateral" | "meio" | "rodape";
export type FormatoBanner =
  "970x250" | "970x90" | "728x90" | "300x250" | "320x100";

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
  ativo?: boolean;
  formato?: FormatoBanner;
  marca?: string;
  frases?: string[];
}

interface ArquivoBanners {
  exemplosCripto?: boolean;
  banners: Banner[];
}

const arquivo = dados as ArquivoBanners;

/** Peças editáveis em /admin. O rótulo "exemplo" fica visível. Não são anunciantes reais. */
export const banners: Banner[] = arquivo.banners;

/** Desligue no JSON para tirar Vellora e BingX do ar sem apagar as peças. */
export const exemplosCripto = arquivo.exemplosCripto !== false;

export function hrefDeBanner(href: string): boolean {
  return banners.some((item) => item.href === href);
}

export function selecionarBanners(
  lista: Banner[],
  espaco: EspacoBanner,
  agora: Date,
  ligarExemplosCripto: boolean,
  formato?: FormatoBanner,
): Banner[] {
  const dia = agora.toISOString().slice(0, 10);
  return lista.filter((item) => {
    if (item.ativo === false) return false;
    if (item.marca && !ligarExemplosCripto) return false;
    if (item.espaco !== espaco) return false;
    if (formato && item.formato !== formato) return false;
    return item.inicio <= dia && item.fim >= dia;
  });
}

export function bannersAtivos(
  espaco: EspacoBanner,
  agora = new Date(),
  formato?: FormatoBanner,
): Banner[] {
  return selecionarBanners(banners, espaco, agora, exemplosCripto, formato);
}
