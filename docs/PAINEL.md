# Painel

O painel fica em `/admin` e usa o [Sveltia CMS](https://github.com/sveltia/sveltia-cms). Ele grava no GitHub, na branch `develop`, no repositório `OMercadoTV/omercado`. Não há senha no repositório.

## Login

1. Abra `https://omercado.tv/admin` (enquanto o domínio não resolve, use o endereço `workers.dev` do site, no caminho `/admin`).
2. O Sveltia abre uma janela no Worker `omercado-cms-auth`.
3. Entre com a conta GitHub que tem permissão de escrita no repositório.
4. O que for salvo vira commit em `develop`. O Workers Builds publica esse commit.

Matérias e patrocinados são Markdown em `src/content/`. Autores são `src/data/autores/*.json` e os banners são `src/data/banners.json`. O site importa esses JSON, então um save no painel entra no próximo build.

## O que o dono configura uma vez

O código do login está em `workers/cms-auth/` (cópia do autenticador MIT do Sveltia). Os segredos ficam só na Cloudflare.

1. No GitHub, Settings → Developer settings → OAuth Apps → New OAuth App.
2. Homepage: `https://omercado.tv`.
3. Callback: `https://omercado-cms-auth.SEU-SUBDOMINIO.workers.dev/callback`.
4. Anote o Client ID e gere um Client Secret. Não cole os dois no Git.
5. Na pasta `workers/cms-auth`, com `npx wrangler login` na conta Free:

```bash
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
npx wrangler secret put ALLOWED_DOMAINS
```

`ALLOWED_DOMAINS` pode ser `omercado.tv,*.workers.dev`.

6. `npx wrangler deploy` dentro de `workers/cms-auth`.
7. Se a URL do Worker não for `https://omercado-cms-auth.workers.dev`, troque `base_url` em `public/admin/config.yml` e faça outro deploy do site.

O OAuth App é grátis. O Worker de login é grátis. Não há plano pago nesse caminho.
