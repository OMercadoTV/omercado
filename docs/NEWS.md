# Notícias

O agregador lê os feeds que responderam XML válido em 14/12/2026. A lista, com os que falharam desligados, está em `src/config/news-sources.config.ts`. Ligar ou desligar uma fonte é mudar `habilitada`.

## O que é guardado

Título, fonte, URL original, data em Brasília, categoria, tags do feed, data da coleta. Resumo curto só se `permitirResumo` é true e o feed trouxe texto. Hoje isso vale para Agência Brasil e Federal Reserve. Paywall (Valor, Bloomberg, Financial Times) nunca guarda resumo.

HTML é removido. URL que não seja `http` ou `https` é descartada. Data futura além de 6 horas ou mais velha que 7 dias fica de fora. Duplicata é a mesma URL (sem `utm_`) ou o mesmo título normalizado com 24 caracteres ou mais.

## Classificação

Palavras do título escolhem a editoria. Feed geral (CNN Brasil, últimas da Agência Brasil, parte da Bloomberg) só entra se alguma palavra bater com economia, política, mercado ou cripto. Se não bater, a manchete não é publicada.

## Falha

Fonte que volta vazia ou com erro HTTP não apaga a coleta anterior. Três falhas seguidas pausam a fonte por seis ciclos do cron. O snapshot da build de 14/12/2026 teve as 27 fontes habilitadas em `ok`.

## Cron

A cada 10 minutos o Worker pega as próximas 4 fontes habilitadas que não estejam em pausa. Uma volta completa leva cerca de uma hora. O script `npm run snapshot` percorre todas de uma vez, fora do limite de CPU.

Não há imagem de terceiro. O link abre a matéria original em outra aba.
