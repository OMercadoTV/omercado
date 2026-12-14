# Deploy

Nada foi publicado daqui. O dono liga o repositório no painel, no plano Free. Não há variável de ambiente para preencher.

## 1. Workers Builds

1. Em [dash.cloudflare.com](https://dash.cloudflare.com), Workers Builds → conecte o GitHub `OMercadoTV/omercado`.
2. Branch de produção nesta fase: **`develop`**. `main` fica para o lançamento.
3. Build: `npm run build`.
4. Deploy: `npx wrangler deploy`.

O Worker se chama `omercado`. Os assets saem em `dist/` (`assets.directory` no `wrangler.jsonc`). O Wrangler do projeto é `^4.173.1`, acima do 4.135.0 exigido pelos Worker Previews. O workflow em `.github/workflows/ci.yml` só testa e compila; quem publica é o Workers Builds.

## 2. KV

O namespace `omercado-cache` (`074dec3203294e53aef42cc8de974f6e`) já está no binding `OMERCADO_KV`, no topo e no bloco `previews`. Previews por branch não herdam binding, então o bloco repete o mesmo id para a pré-visualização também ler esse KV. Cron fica só no topo: preview não recebe Cron Trigger.

Com o KV vazio, `/api/*.json` devolve o snapshot que o build colocou em `dist` (cópia de `public/api`). Não precisa semear o KV antes do primeiro deploy.

São três crons no mesmo Worker (o máximo da conta grátis é 5, somando todos os Workers):

| Cron (UTC)     | Função             | Escritas previstas |
| -------------- | ------------------ | ------------------ |
| `*/5 * * * *`  | Cotações           | até 288/dia        |
| `*/10 * * * *` | Lote de notícias   | até 144/dia        |
| `0 * * * *`    | Indicadores e live | até 48/dia         |

O total fica perto de 480, abaixo de 1.000. Se o JSON não mudou, a escrita é pulada.

## 3. O que não criar agora

- D1: o código aceita o binding `DB`, mas ele não está no `wrangler.jsonc`. O schema está em `workers/schema.sql` para quando quiser histórico.
- R2: não usar sem confirmar se a conta pede cartão.
- Segredo: a v1 não precisa de chave. Se alguma for criada, `wrangler secret put NOME`, nunca no Git.

## 4. Domínio

`src/config/site.config.ts` usa `https://omercadotv.com.br` como URL provisória (canonical, sitemap, Open Graph). Troque pelo domínio real, faça um build e só então aponte o DNS. Não há compra de domínio neste repositório.

## 5. Conferir depois do primeiro deploy

- `https://SEU-DOMINIO/` abre o HTML.
- `https://SEU-DOMINIO/api/home.json` devolve JSON (no início, o snapshot do build; depois, o KV).
- No painel, Cron Triggers aparecem três vezes e o uso de KV writes fica abaixo de 1.000/dia.
