# Arquitetura

```text
Visitante
  ├─ HTML, CSS, imagem, fonte  →  static assets (sem contar no Worker)
  ├─ /api/*.json               →  Worker lê KV; se a chave não existe, devolve o JSON do build
  ├─ iframe                    →  YouTube
  └─ widgets                   →  TradingView (no navegador)

Cron (o mesmo Worker)
  ├─ */5  * * * *   cripto e câmbio        →  KV cotacoes
  └─ 0    * * * *   indicadores e live do YouTube → KV indicadores e live
```

Páginas Astro são estáticas. O HTML já sai com a última coleta versionada em `src/data/snapshot/`. O JavaScript, com a aba visível, pede `/api/home.json` a cada 60 segundos e troca preço. Não troca manchete de terceiros: o site só lista reportagem em `src/content/materias`.

O código de coleta fica em `src/services/` e é o mesmo no script `npm run snapshot` e no Worker.

KV guarda um JSON por conjunto (`cotacoes`, `live`, `indicadores`). A escrita só acontece se o texto mudou.

Configs centrais em `src/config/`: site, tema, canais, mercados, anúncio, redes e navegação.
