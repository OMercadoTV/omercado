# O Mercado TV

Portal brasileiro de notícias financeiras com TV ao vivo. A primeira versão agrega manchetes de feeds públicos, mostra cripto e câmbio com fonte nomeada e embute a transmissão do canal [YouTube @OMercadoTV](https://www.youtube.com/@OMercadoTV).

Slogan: **O Brasil em pauta. O mercado em foco.**

## Stack

Astro, TypeScript e Tailwind. O alvo de hospedagem é Cloudflare Workers com static assets, Cron Triggers e KV. Nada nesta versão exige plano pago, máquina ligada ou sessão de IA.

## Rodar localmente

```bash
npm install
npm run dev
```

Build e checagens:

```bash
npm test
npm run lint
npm run typecheck
npm run build
npm run preview
```

`npm run snapshot` busca de novo os feeds, a Binance, a PTAX e o feed do YouTube e grava `src/data/snapshot/` e `public/api/`. O site estático usa essa coleta. Não invente notícia no JSON.

## O que a primeira versão faz

- Tema escuro (padrão) e claro, guardado no navegador.
- Barra de cotações: BTC, ETH e SOL na Binance; dólar e euro na AwesomeAPI, com PTAX de fechamento se ela falhar. Índices e commodities no widget da TradingView.
- Home com player e últimas notícias lado a lado no desktop.
- Canais em `src/config/channels.config.ts`. O Canal 2 (Bitcoin ao vivo) fica oculto até ter URL.
- Agregador: Worker com cron em lotes de 4 feeds. Na build, o snapshot já coletado entra no HTML.
- Páginas institucionais em rascunho, sem e-mail, preço ou audiência inventados.
- Espaço de anúncio só aparece quando `advertising.config.ts` tem anunciante, imagem e link.

## Publicação agendada

As matérias saem uma a cada 30 minutos, das 06:00 às 23:30 no horário de Rio Branco (UTC−5). Entre 00:00 e 06:00 não sai nada. O lote pode chegar com `pubDate` no futuro: o build só gera página, lista, RSS, sitemap e news-sitemap para matéria com `draft: false` e `pubDate` já vencido na hora daquele build.

O Worker `omercado` dispara o rebuild nesses horários. Em UTC, os crons são `0,30 11-23 * * *` e `0,30 0-4 * * *` (06:00 e 23:30 de Rio Branco). O endereço do deploy hook não fica no git. No painel da Cloudflare, em Workers Builds do projeto, crie um hook da branch `develop` e grave o URL no Worker:

```bash
npx wrangler secret put DEPLOY_HOOK_URL
```

Sem esse secret o cron não chama nada. Para pausar, apague o secret (`npx wrangler secret delete DEPLOY_HOOK_URL`) ou desative o hook no painel. O cron continua, mas não há build novo e nenhuma matéria futura entra no ar.

## Documentação

| Arquivo                                          | Assunto                                     |
| ------------------------------------------------ | ------------------------------------------- |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)     | Peças e fluxo                               |
| [docs/DEPLOY.md](docs/DEPLOY.md)                 | Cloudflare e GitHub, sem deploy feito daqui |
| [docs/CLOUDFLARE.md](docs/CLOUDFLARE.md)         | Workers, KV, cron, limites                  |
| [docs/NEWS.md](docs/NEWS.md)                     | Feeds e regras de exibição                  |
| [docs/MARKETS.md](docs/MARKETS.md)               | Cotações e o que não é número nosso         |
| [docs/TV.md](docs/TV.md)                         | Canais e player                             |
| [docs/ADS.md](docs/ADS.md)                       | Formatos                                    |
| [docs/SEO.md](docs/SEO.md)                       | Meta, sitemap, schema                       |
| [docs/COSTS.md](docs/COSTS.md)                   | Plano grátis e onde estoura                 |
| [docs/ROADMAP.md](docs/ROADMAP.md)               | Depois desta entrega                        |
| [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md) | Estado e pendências                         |
| [AGENTS.md](AGENTS.md)                           | Regras para quem for alterar o código       |

O domínio público em `src/config/site.config.ts` é `https://omercado.tv`. Ele ainda não foi comprado; o passo para ligá-lo ao Worker está em `docs/DEPLOY.md`. O `wrangler.jsonc` não declara essa rota.
