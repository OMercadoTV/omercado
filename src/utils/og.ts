export const URL_CANONICA = "https://omercado.tv";
export const URL_PREVIEW = "https://omercado.silentambitionclub.workers.dev";

/** Prefixo que o Worker ainda troca quando o HTML foi gerado com o domínio futuro. */
export const SITE_ORIGEM = URL_CANONICA;

/** Host das URLs absolutas. SITE_URL ganha. develop usa o preview; main, o domínio. */
export function urlPorBranch(
  branch: string | undefined,
  explicita?: string,
): string {
  const direta = explicita?.trim().replace(/\/$/, "");
  if (direta) return direta;
  if (branch === "main") return URL_CANONICA;
  if (branch === "develop") return URL_PREVIEW;
  return URL_CANONICA;
}

type EnvBuild = {
  WORKERS_CI_BRANCH?: string;
  CF_PAGES_BRANCH?: string;
  GITHUB_REF_NAME?: string;
  SITE_URL?: string;
};

export function urlPublica(env: EnvBuild): string {
  const branch =
    env.WORKERS_CI_BRANCH || env.CF_PAGES_BRANCH || env.GITHUB_REF_NAME;
  return urlPorBranch(branch, env.SITE_URL);
}

/** Troca o domínio canônico pelo host que está servindo a página. */
export function urlParaHost(valor: string, origem: string): string {
  if (!valor.startsWith(SITE_ORIGEM)) return valor;
  return origem.replace(/\/$/, "") + valor.slice(SITE_ORIGEM.length);
}
