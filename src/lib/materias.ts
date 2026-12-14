import { type CollectionEntry, getCollection } from "astro:content";
import { dentroDe48h } from "../utils/news-window.ts";
import { jaNoAr } from "./publicacao.ts";

export { dentroDe48h };

export type Materia = CollectionEntry<"materias">;

export function visivel(entrada: {
  data: { draft?: boolean; pubDate?: Date };
}): boolean {
  if (entrada.data.draft && import.meta.env.PROD) return false;
  const publicadaEm = entrada.data.pubDate;
  if (publicadaEm && !jaNoAr(publicadaEm, new Date())) return false;
  return true;
}

export async function materiasPublicadas(): Promise<Materia[]> {
  const todas = await getCollection("materias");
  return todas
    .filter(visivel)
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

export const rotuloEditoria: Record<string, string> = {
  mercados: "Mercados",
  economia: "Economia",
  politica: "Política",
  internacional: "Internacional",
  criptomoedas: "Criptomoedas",
  investimentos: "Investimentos",
  negocios: "Negócios",
  tecnologia: "Tecnologia",
  curiosidades: "Curiosidades",
};
