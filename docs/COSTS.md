# Custo

Tudo abaixo cabe no plano grátis, com as ressalvas da pesquisa de 14/12/2026.

- HTML, CSS, fonte e imagem não contam nas 100 mil requisições do Worker.
- Cada visita com a aba aberta pede `/api/home.json` a cada 60 segundos, só se a aba está visível. Uma visita de poucos minutos gasta poucas requisições. No desenho antigo de ~10 chamadas por visita, o teto ficava perto de 100 mil visitas/mês no pico. Com uma chamada, o teto sobe. O número exato depende de quanto tempo a aba fica aberta; o painel da Cloudflare é a medida real.
- KV writes são o teto que não depende de visita. Três crons ficam em torno de 480/dia se todo ciclo gravar. A gravação condicional reduz isso.
- GitHub Actions no repositório privado usa o crédito de US$ 12/mês (cerca de 2.000 minutos em Linux). O workflow só roda em pull request e push em `develop`. Não há Action agendada.
- Workers Builds: 3.000 minutos/mês no plano grátis, um build por vez.

Não usar Action para atualizar cotação. Não ligar o plano de US$ 5 nem R2 sem decisão explícita. Se o tráfego passar de cem mil visitas no mês e o painel mostrar 429 no Worker, o caminho seguinte é reduzir a frequência do poll ou publicar o JSON em CDN, não improvisar servidor local.
