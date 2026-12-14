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

- Acesso à conta Cloudflare (plano grátis basta).
- Autorização para conectar o GitHub `OMercadoTV/omercado`.
- Um namespace KV e o id colado no `wrangler.jsonc`.
- A branch de produção apontando para `develop`.
- O domínio definitivo, se for diferente de `omercadotv.com.br`.

Não é necessário cartão para o desenho atual. Não ativar R2 nem o plano Workers de US$ 5 sem uma decisão explícita.
