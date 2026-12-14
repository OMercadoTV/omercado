# Deploy

Nada foi publicado. A conta Cloudflare ainda não está ligada a este repositório. Os passos abaixo são para quando a conta existir. Não rode `wrangler deploy` antes de trocar o id do KV.

## 1. Conta e repositório

1. Entre em [dash.cloudflare.com](https://dash.cloudflare.com) com o plano grátis.
2. Workers e Pages → Create → importe o GitHub `OMercadoTV/omercado`.
3. Branch de produção: **`develop`**. Não use `main`. Esta fase não faz merge em `main`.
4. Comando de build: `npm run build`.
5. O deploy usa `wrangler.jsonc` (`npx wrangler deploy` no passo de publicação do Workers Builds). O diretório de assets é `dist/`.

Workers Builds está no plano grátis com limite de minutos. O workflow em `.github/workflows/ci.yml` só testa e compila; não publica.

## 2. KV

No computador, com `npx wrangler login` feito na conta certa:

```bash
npx wrangler kv namespace create OMERCADO_KV
```

Copie o id para `wrangler.jsonc`, no lugar de `SUBSTITUA_PELO_ID_DO_KV`. Sem esse id o `wrangler deploy` não deve ser tentado.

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
