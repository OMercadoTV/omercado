# Estado do projeto

Data: 14/12/2026. Versão 0.1.0. Sem deploy.

## Feito

- Fases 1 a 3: marca, cotações, cabeçalho, home, TV, páginas institucionais, SEO, slots de anúncio.
- Fase 4 iniciada: Worker de cron, normalização, dedupe, fuso, sanitização e snapshot real coletado nesta data (120 manchetes, 27 fontes ok, Binance ok, PTAX de fechamento no câmbio, live `m7zcRfHuxyI`, Selic 13,75, medo e ganância 6).

## Testado nesta entrega

- `npm test` (dedupe, fuso, sanitização, RSS).
- `npm run lint`, `npm run typecheck`, `npm run build`.
- Home em tema escuro e claro, desktop e mobile, sem rolagem horizontal da página.

## Pendências

- Ligar o GitHub no Workers Builds, branch de produção `develop`, build `npm run build`, deploy `npx wrangler deploy`. O KV `omercado-cache` já está no `wrangler.jsonc`. Nenhuma variável de ambiente.
- Domínio real em `site.config.ts`.
- AwesomeAPI estava em 429; o câmbio exibido é PTAX de fechamento, com esse aviso na barra.
- Termos comerciais da TradingView e da Binance não confirmados.
- Copom sem datas (página oficial em JavaScript).
- Canal 2 sem URL.
- E-mail de contato vazio de propósito.
- "Mais acessadas" não é ranking: não há medição de audiência.
- CI do GitHub ainda não rodou neste repositório (o workflow entra no PR).

## Limitações

O plano grátis não tem SLA. A Cloudflare pode encerrar serviço grátis. O código fica no GitHub para poder sair da plataforma. Preço de bolsa e commodity em tempo real, com licença para site comercial, não existe de graça: por isso o widget.
