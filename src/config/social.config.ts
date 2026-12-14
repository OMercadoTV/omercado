export interface SocialLink {
  id: string;
  nome: string;
  url: string;
  habilitado: boolean;
}

/** Só entra na interface o item habilitado e com URL. Os demais ficam de fora, sem botão morto. */
export const socialLinks: SocialLink[] = [
  {
    id: "youtube",
    nome: "YouTube",
    url: "https://www.youtube.com/@OMercadoTV",
    habilitado: true,
  },
  { id: "instagram", nome: "Instagram", url: "", habilitado: false },
  { id: "x", nome: "X", url: "", habilitado: false },
  { id: "tiktok", nome: "TikTok", url: "", habilitado: false },
  { id: "linkedin", nome: "LinkedIn", url: "", habilitado: false },
];

export function sociaisVisiveis(): SocialLink[] {
  return socialLinks.filter(
    (item) => item.habilitado && item.url.startsWith("https://"),
  );
}
