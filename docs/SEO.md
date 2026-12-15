# SEO

Cada página tem `title`, `description`, canonical, Open Graph e Twitter Card (`summary_large_image`). A imagem é `public/images/og.png` (logo e slogan sobre preto).

`public/robots.txt` aponta o sitemap. `@astrojs/sitemap` gera `sitemap-index.xml` no build.

JSON-LD `Organization` sai em todas as páginas, com nome, URL, slogan, logo e o YouTube. Páginas internas também têm `BreadcrumbList`.

`lang` é `pt-BR`. O tema e os ícones PWA estão no `manifest.webmanifest`. Favicon SVG e PNGs 16, 32, 180, 192 e 512 saem do avatar OM/TV.

A URL canônica, o sitemap, o Open Graph e o JSON-LD usam o host do build, em `site.config.ts`. `develop` aponta para `https://omercado.silentambitionclub.workers.dev`. `main` aponta para `https://omercado.tv`. Isso não muda o arquivo do Wrangler.
