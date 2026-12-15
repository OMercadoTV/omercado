const MARGEM_ATUALIZACAO_MS = 30 * 60 * 1000;

export function jaNoAr(pubDate: Date, agora: Date): boolean {
  return pubDate.getTime() <= agora.getTime();
}

/** Revisão de verdade: existe e passou de 30 minutos depois da publicação. */
export function foiAtualizada(
  pubDate: Date,
  updatedDate?: Date | null,
): boolean {
  if (!updatedDate) return false;
  return updatedDate.getTime() - pubDate.getTime() > MARGEM_ATUALIZACAO_MS;
}

export function dataModificada(pubDate: Date, updatedDate?: Date | null): Date {
  return updatedDate ?? pubDate;
}
