# Anúncios

Formatos em `src/config/advertising.config.ts`: 970×250, 970×90, 728×90, 300×250, 300×600 e 320×100.

O componente só desenha o espaço se `anunciante`, `imagem` e `href` estiverem preenchidos. Nesta versão os seis estão vazios, então a home não reserva buraco.

Não há preço, CPM nem audiência. A página `/anuncie` diz isso com todas as letras. Imagem de patrocinador, quando existir, precisa ser leve: o termo de CDN da Cloudflare restringe volume desproporcional de arquivo grande no plano grátis. Vídeo de anúncio não entra; o vídeo do portal já é o do YouTube.
