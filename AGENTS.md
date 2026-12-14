# Agentes

Regras para quem alterar este repositório.

- Não invente notícia, preço, audiência, e-mail, CNPJ ou data de Copom. Se a fonte falhar, mantenha o último valor com horário ou mostre "indisponível".
- Não copie o texto integral de matéria. Título, fonte, link e, só quando a fonte autoriza, um trecho curto que já veio no feed.
- Não hospede vídeo. O embed é o do YouTube (`youtube-nocookie`).
- Não faça deploy na Cloudflare nem publique o app no Grok Build sem pedido explícito. A conta ainda será conectada.
- Não commite segredo. Use `.env.example` e, no deploy, secret da Cloudflare.
- Não faça merge em `main`. A integração desta fase é a branch `develop`.
- Mantenha a paleta do brand board: preto `#000000`, cinza escuro `#1A1A1A`, cinza médio `#6B6B6B`, cinza claro `#D9D9D9`, branco `#FFFFFF`. O vermelho `#E10600` é só o selo AO VIVO e a tarja Urgente.
- Fonte Montserrat, auto-hospedada em `public/fonts`. Sem emoji na interface. Cantos de 2px. Sem gradiente.
- O Canal 2 só entra no seletor quando `videoUrl` ou `videoIdFallback` existir e `habilitado` for true.
- Cron do Worker: no máximo 4 feeds por execução, uma chave KV por conjunto, e só grave se o JSON mudou. O plano grátis tem 1.000 escritas por dia e 10 ms de CPU.
- Índices e commodities não ganham preço próprio. Ficam no widget da TradingView, com a marca dele.
- Rode `npm test`, `npm run lint`, `npm run typecheck` e `npm run build` antes de entregar.
