import alexandreJson from "./autores/alexandre-santos.json";
import saraJson from "./autores/sara-oliveira.json";

export interface Autor {
  slug: string;
  nome: string;
  nomeExibido: string;
  honorificSuffix?: string;
  cargo: string;
  formacao: string;
  bio: string;
  foto: string;
  fotoAssinatura: string;
  alt: string;
  editorias: string[];
  jobTitle: string;
}

/** Bios editáveis em /admin. O site importa estes JSON. */
export const autores: Autor[] = [alexandreJson as Autor, saraJson as Autor];

export function autorPorSlug(slug: string): Autor | undefined {
  return autores.find((autor) => autor.slug === slug);
}
