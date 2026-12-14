# Estatísticas

A contagem não usa cookie. O navegador manda um POST para `/api/evento` com a página e a referência. O clique de banner passa por `/api/clique` e só redireciona se o destino estiver em `src/data/banners.json`. O Worker grava um ponto no Workers Analytics Engine, se o binding `ANALYTICS` existir. País, estado e cidade vêm de `request.cf`. O IP não é guardado.

O dataset previsto se chama `omercado_eventos`. O plano Free inclui 100 mil pontos gravados e 10 mil consultas por dia. Não marque nenhum produto pago.

O binding **não está** no `wrangler.jsonc`. O Workers Builds desta conta recusou o deploy quando ele foi adicionado (o erro habitual é o código 10089, Analytics Engine ainda não habilitado no painel). Sem o binding o site publica, o POST responde 204 e nenhum ponto é gravado. Quando o painel permitir, acrescente isto no topo e de novo dentro de `previews`:

```jsonc
"analytics_engine_datasets": [
  { "binding": "ANALYTICS", "dataset": "omercado_eventos" }
]
```

## Relatório

A página é `/admin/relatorio`. Ela não mostra número inventado. Sem consulta configurada, o texto explica o que falta.

Proteção, uma das duas:

1. Cloudflare Access (grátis até 50 usuários): Zero Trust → Access → Applications → Self-hosted → caminho `/admin/relatorio` e `/api/relatorio`. Quem passa pelo Access chega com o cabeçalho `Cf-Access-Authenticated-User-Email` e o Worker libera a consulta.
2. Secret `RELATORIO_SENHA`: `npx wrangler secret put RELATORIO_SENHA`. A página pede essa senha e manda `Authorization: Bearer`.

Para a tabela sair do vazio, crie também, como secret, não no Git:

- `CLOUDFLARE_ACCOUNT_ID`
- `ANALYTICS_API_TOKEN` com permissão de leitura do Analytics Engine

O CSV e o botão Imprimir usam só as linhas que a API devolveu. Se a lista vier vazia, o CSV sai só com o cabeçalho, quando houver chaves, ou vazio.
