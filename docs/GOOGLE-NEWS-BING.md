# Google News e Bing News

O domínio canônico é `https://omercado.tv`. Enquanto ele não estiver no ar, faça estes passos no endereço que já responde e repita a propriedade quando o domínio resolver.

## Google Search Console

1. Abra [search.google.com/search-console](https://search.google.com/search-console).
2. Adicione a propriedade `https://omercado.tv` (prefixo de URL).
3. Prove a propriedade. O caminho mais simples no plano Free é a verificação por DNS, quando o domínio estiver na Cloudflare. Até lá, use a meta tag na propriedade do `workers.dev` se quiser acompanhar o preview.
4. Envie o sitemap `https://omercado.tv/sitemap-index.xml`.
5. Envie também `https://omercado.tv/news-sitemap.xml`. Ele só lista reportagem própria das últimas 48 horas. Com os rascunhos de exemplo, o arquivo fica vazio. Isso é o esperado.
6. Em Configurações, peça a indexação só depois que houver matéria publicada (`draft: false`).

## Google Publisher Center

1. Abra [publishercenter.google.com](https://publishercenter.google.com).
2. O Google News não exige inscrição para o conteúdo elegível, mas a publicação ajuda a conferir a marca.
3. Informe o nome O Mercado TV, o site `https://omercado.tv` e as páginas de transparência: `/sobre`, `/expediente`, `/politica-editorial`, `/correcoes` e `/contato`.
4. Não envie a seção Na imprensa como se fosse notícia própria. Ela não está no news-sitemap e `/noticias` está com `noindex`.

## Bing Webmaster

1. Abra [bing.com/webmasters](https://www.bing.com/webmasters).
2. Importe o site a partir do Search Console ou adicione `https://omercado.tv` e valide por DNS.
3. Envie os mesmos dois sitemaps.

## Bing PubHub

1. As regras estão em [PubHub publisher guidelines](https://www.bing.com/webmasters/help/pubhub-publisher-guidelines-32ce5239).
2. O site precisa ter dono identificável, contato e autoria com nome. Alexandre Santos e Sara Oliveira, DMPC™, já têm página de autor.
3. CNPJ, endereço e e-mail ainda estão como "a preencher". Complete isso em `/expediente` e `/contato` antes de pedir inclusão.
4. O contato do programa é bingnewspb@microsoft.com. Não envie a mensagem daqui: isso é uma decisão do dono.
5. Não peça inclusão de manchetes agregadas. O PubHub recusa site cujo objetivo principal é agregar notícia de terceiros.

## O que ainda falta para a inscrição ficar forte

- E-mail de redação publicado.
- CNPJ e endereço.
- Matérias próprias publicadas com regularidade, não só rascunhos.
