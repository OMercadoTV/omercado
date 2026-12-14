export const SITE_ORIGEM = "https://omercado.tv";

/** Troca o domínio canônico pelo host que está servindo a página. */
export function urlParaHost(valor: string, origem: string): string {
  if (!valor.startsWith(SITE_ORIGEM)) return valor;
  return origem.replace(/\/$/, "") + valor.slice(SITE_ORIGEM.length);
}
