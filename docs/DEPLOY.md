# Deploy

Nada foi publicado daqui. O dono liga o repositório no painel, no plano Free. Não há variável de ambiente para preencher.

## 1. Workers Builds

1. Em [dash.cloudflare.com](https://dash.cloudflare.com), Workers Builds → conecte o GitHub `OMercadoTV/omercado`.
2. Branch de produção nesta fase: **`develop`**. `main` fica para o lançamento.
3. Build: `npm run build`.
4. Deploy: `npx wrangler deploy`.

O Worker se chama `omercado`. Os assets saem em `dist/` (`assets.directory` no `wrangler.jsonc`). O Wrangler do projeto é `^4.173.1`, acima do 4.135.0 exigido pelos Worker Previews. O workflow em `.github/workflows/ci.yml` só testa e compila; quem publica é o Workers Builds.

Enquanto o host for `*.workers.dev`, o Worker acrescenta `X-Robots-Tag: noindex, nofollow` e uma meta `robots` no HTML. O domínio `omercado.tv`, quando estiver ligado no painel, não recebe essa marca. `run_worker_first` fica ligado para essa checagem existir em toda resposta.

## 2. KV

O namespace `omercado-cache` (`074dec3203294e53aef42cc8de974f6e`) já está no binding `OMERCADO_KV`, no topo e no bloco `previews`. Previews por branch não herdam binding, então o bloco repete o mesmo id para a pré-visualização também ler esse KV. Cron fica só no topo: preview não recebe Cron Trigger.

Com o KV vazio, `/api/*.json` devolve o snapshot que o build colocou em `dist` (cópia de `public/api`). Não precisa semear o KV antes do primeiro deploy.

São dois crons no mesmo Worker (o máximo da conta grátis é 5, somando todos os Workers):

| Cron (UTC)    | Função             | Escritas previstas |
| ------------- | ------------------ | ------------------ |
| `*/5 * * * *` | Cotações           | até 288/dia        |
| `0 * * * *`   | Indicadores e live | até 48/dia         |

Não há cron de manchete de outros veículos. O total fica abaixo de 1.000. Se o JSON não mudou, a escrita é pulada.

## 3. O que não criar agora

- D1: o código aceita o binding `DB`, mas ele não está no `wrangler.jsonc`. O schema está em `workers/schema.sql` para quando quiser histórico.
- R2: não usar sem confirmar se a conta pede cartão.
- Segredo: a v1 não precisa de chave. Se alguma for criada, `wrangler secret put NOME`, nunca no Git.

## 4. Domínio omercado.tv

O canonical, o sitemap, o RSS, o Open Graph e o JSON-LD saem do host do build (`src/config/site.config.ts`). Na branch `develop`, o Workers Builds define `WORKERS_CI_BRANCH` e as URLs ficam em `https://omercado.silentambitionclub.workers.dev`. Na `main`, ficam em `https://omercado.tv`. `SITE_URL` na hora do build substitui os dois. O domínio ainda não foi comprado. O `wrangler.jsonc` **não** tem `routes` nem custom domain.

Quando o domínio estiver comprado:

1. Adicione `omercado.tv` na conta Cloudflare (plano Free) e troque os nameservers no registrador para os que a Cloudflare mostrar.
2. Espere o domínio ficar ativo no painel.
3. Abra o Worker `omercado` → Settings → Domains & Routes → Add → Custom Domain → `omercado.tv`.
4. A Cloudflare cria o registro DNS. Não cole esse domínio no `wrangler.jsonc` enquanto o site ainda não estiver no ar; o painel basta para esta ligação.
5. Se quiser `www.omercado.tv`, repita o Custom Domain para `www` e, no DNS, redirecione `www` para o ápice. O canonical continua `https://omercado.tv`, sem `www`.
6. Abra `https://omercado.tv` e confira se o certificado ficou ativo. Até esse passo, o endereço que responde é o `workers.dev` do deploy.

## 5. Conferir depois do primeiro deploy

- `https://SEU-DOMINIO/` abre o HTML.
- `https://SEU-DOMINIO/api/home.json` devolve JSON (no início, o snapshot do build; depois, o KV).
- No painel, Cron Triggers aparecem três vezes e o uso de KV writes fica abaixo de 1.000/dia.
