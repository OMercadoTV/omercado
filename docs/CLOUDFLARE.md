# Cloudflare

Recomendação seguida: **Workers com static assets**, não Pages. Pages continua existindo; aqui o cron precisa de Worker de qualquer forma. Guia da Cloudflare para Astro: workers com assets estáticos. `run_worker_first` cobre só `/api/*`, para o HTML não gastar as 100 mil requisições diárias.

## Limites do plano grátis que este projeto respeita

| Recurso               | Limite                                        | Uso previsto                                                           |
| --------------------- | --------------------------------------------- | ---------------------------------------------------------------------- |
| Requisições do Worker | 100.000/dia (zera 00:00 UTC, 21h em Brasília) | Só `/api/*` e os crons                                                 |
| CPU do cron           | 10 ms                                         | Lote de 4 feeds, no máximo 6 itens parseados                           |
| Subrequests           | 50                                            | Cotações: Binance + AwesomeAPI e, se falhar, PTAX. Notícias: 4 fetches |
| KV writes             | 1.000/dia                                     | Três chaves, nas frequências de `docs/DEPLOY.md`                       |
| KV reads              | 100.000/dia                                   | Cache da resposta por 30 s                                             |
| Crons                 | 5 por conta                                   | 3 neste Worker                                                         |
| Assets                | requisição grátis; 20.000 arquivos            | O build fica bem abaixo                                                |

`compatibility_date` é `2026-12-14`. Não há `nodejs_compat`: o Worker usa só API web.

## O que a conta do usuário precisa fornecer

- Ligar o GitHub `OMercadoTV/omercado` no Workers Builds (plano Free).
- Branch de produção `develop` nesta fase. `main` fica para o lançamento.
- Build `npm run build` e deploy `npx wrangler deploy`.
- Nenhuma variável de ambiente. O KV `omercado-cache` já está no `wrangler.jsonc`, inclusive em `previews`.
- O binding `ANALYTICS` fica de fora até o Analytics Engine estar habilitado no painel. Com ele no `wrangler.jsonc`, o upload desta conta falha e o preview para de publicar. O passo está em `docs/ESTATISTICAS.md`.
- O build de `develop` grava o host `workers.dev` nas URLs absolutas. `omercado.tv` entra quando a branch de produção for `main`. A compra e o DNS ficam para depois; o `wrangler.jsonc` não tem custom domain. O passo a passo está em `docs/DEPLOY.md`.

Não é necessário cartão para o desenho atual. Não ativar R2 nem o plano Workers de US$ 5 sem uma decisão explícita.
