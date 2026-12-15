import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const editorias = z.enum([
  "mercados",
  "economia",
  "politica",
  "internacional",
  "criptomoedas",
  "investimentos",
  "negocios",
  "tecnologia",
  "curiosidades",
]);

const materia = {
  title: z.string(),
  description: z.string(),
  author: z.string(),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date().optional(),
  section: editorias,
  image: z.string(),
  imageAlt: z.string(),
  imageCredit: z.string(),
  draft: z.boolean().default(false),
  exemplo: z.boolean().default(false),
};

export const collections = {
  materias: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/materias" }),
    schema: z.object(materia),
  }),
  patrocinados: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/patrocinados" }),
    schema: z.object({
      ...materia,
      anunciante: z.string(),
    }),
  }),
};
