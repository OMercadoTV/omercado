# Arquitetura

```text
Visitante
  ├─ HTML, CSS, imagem, fonte  →  static assets (sem contar no Worker)
  ├─ /api/*.json               →  Worker lê KV; se a chave não existe, devolve o JSON do build
  ├─ iframe                    →  YouTube
  └─ widgets                   →  TradingView (no navegador)

Cron (o mesmo Worker)
  ├─ */5  * * * *   cripto e câmbio        →  KV cotacoes
  ├─ */10 * * * *   4 feeds RSS            →  KV noticias  (+ D1 se o binding existir)
  └─ 0    * * * *   Selic, medo e ganância, live do YouTube → KV indicadores e live
```

Páginas Astro são estáticas. O HTML já sai com a última coleta versionada em `src/data/snapshot/`. O JavaScript, com a aba visível, pede `/api/home.json` a cada 60 segundos e troca preço e manchete sem recarregar. Se a rede falha, usa o último JSON do `localStorage` e o HTML continua no ar.

O código de coleta fica em `src/services/` e é o mesmo no script `npm run snapshot` e no Worker. O script baixa todas as fontes. O cron baixa um lote de 4, para caber em 10 ms de CPU e 50 subrequests.

KV guarda um JSON por conjunto (`cotacoes`, `noticias`, `live`, `indicadores`). A escrita só acontece se o texto mudou. D1 é opcional (`workers/schema.sql`) e só recebe id, título, fonte, URL, datas e categoria.

Configs centrais em `src/config/`: site, tema, canais, fontes, mercados, anúncio, redes e navegação.
