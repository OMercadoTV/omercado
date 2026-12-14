export interface PaginaInstitucional {
  slug: string;
  titulo: string;
  descricao: string;
  blocos: { titulo?: string; texto: string[] }[];
}

export const paginas: PaginaInstitucional[] = [
  {
    slug: "quem-somos",
    titulo: "Quem somos",
    descricao: "O que é o portal O Mercado TV nesta primeira versão.",
    blocos: [
      {
        texto: [
          "O Mercado TV é um portal brasileiro de notícias financeiras com uma TV ao vivo em cima do canal de YouTube @OMercadoTV. O slogan é: O Brasil em pauta. O mercado em foco.",
          "Esta página é o rascunho institucional da primeira versão. Não há CNPJ, endereço, redação ou audiência publicados aqui, porque esses dados ainda não foram informados. Quando existirem, entram neste texto com fonte.",
          "O portal não grava vídeo. A transmissão continua no YouTube. As manchetes são títulos de feeds públicos, com link para o veículo que publicou a matéria.",
        ],
      },
    ],
  },
  {
    slug: "contato",
    titulo: "Contato",
    descricao: "Como falar com o portal quando houver um canal publicado.",
    blocos: [
      {
        texto: [
          "O e-mail de contato ainda não foi definido em site.config.ts. Por isso não há formulário: um botão de envio sem destino seria um beco.",
          "O canal público que já existe é o YouTube @OMercadoTV. O endereço está no rodapé e no cabeçalho.",
          "Quando um e-mail for preenchido na configuração, esta página passa a exibi-lo.",
        ],
      },
    ],
  },
  {
    slug: "anuncie",
    titulo: "Anuncie conosco",
    descricao:
      "Formatos de anúncio previstos. Sem tabela de preço e sem número de audiência.",
    blocos: [
      {
        texto: [
          "Os espaços previstos são 970×250, 970×90, 728×90, 300×250, 300×600 e 320×100. Eles ficam no arquivo advertising.config.ts.",
          "Nenhum anunciante está ativo. O espaço vazio não aparece no site.",
          "Não há tabela comercial, CPM ou audiência nesta versão. Esses números só entram quando forem reais. O e-mail comercial também ainda não foi publicado.",
        ],
      },
    ],
  },
  {
    slug: "privacidade",
    titulo: "Privacidade",
    descricao: "O que esta versão guarda no navegador e o que não coleta.",
    blocos: [
      {
        titulo: "O que o portal guarda",
        texto: [
          "O tema (claro ou escuro) fica no localStorage do navegador, na chave omercado-tema. A última resposta de /api/home.json também pode ficar no localStorage se a atualização automática funcionar, para o caso de a rede cair.",
          "Não há conta, senha, cadastro nem newsletter nesta versão. O portal não pede nome, e-mail ou documento.",
        ],
      },
      {
        titulo: "Terceiros",
        texto: [
          "O player do YouTube e os widgets da TradingView são carregados do domínio deles. Esses serviços podem definir cookies quando o embed entra na página. O player só troca a fachada pelo iframe quando o bloco entra na tela ou quando você aperta Assistir.",
          "Não há ferramenta de audiência ligada. Se o Web Analytics da Cloudflare for ativado depois, a página de privacidade será atualizada.",
        ],
      },
    ],
  },
  {
    slug: "cookies",
    titulo: "Cookies",
    descricao: "Cookies desta versão e o que os embeds podem gravar.",
    blocos: [
      {
        texto: [
          "O portal, nesta versão, não grava cookie próprio. A preferência de tema usa localStorage, que não é cookie.",
          "YouTube e TradingView podem gravar cookies quando os embeds carregam. Isso está descrito na política de privacidade.",
          "Não há banner de consentimento de marketing porque não há cookie de publicidade próprio. Se um anunciante passar a usar rastreador, esta página e o banner precisam ser revistos antes.",
        ],
      },
    ],
  },
  {
    slug: "termos",
    titulo: "Termos de uso",
    descricao: "Condições de uso da primeira versão do portal.",
    blocos: [
      {
        texto: [
          "O portal é informativo. Nada aqui é oferta, recomendação ou consultoria de investimento.",
          "Manchetes, marcas e textos integrais pertencem aos veículos de origem. O Mercado TV mostra título, fonte e o link. Resumo curto só aparece quando a fonte autoriza e o feed traz o texto.",
          "Cotações de cripto vêm da Binance. Câmbio vem da AwesomeAPI ou, se ela falhar, da PTAX de fechamento do Banco Central. Índices e commodities aparecem em widgets da TradingView, com o atraso e a marca deles.",
          "O serviço pode ficar indisponível. Não há SLA nesta versão gratuita.",
        ],
      },
    ],
  },
  {
    slug: "politica-editorial",
    titulo: "Política editorial",
    descricao: "Como o portal escolhe o que aparece.",
    blocos: [
      {
        texto: [
          "A home e as editorias são montadas por um agregador. Ele lê feeds RSS ligados em news-sources.config.ts, tira HTML, converte o horário para Brasília, remove duplicata de URL ou de título e classifica por palavras do título.",
          "Não reescrevemos a matéria e não furamos paywall. Valor, Bloomberg e Financial Times entram só com título e link.",
          "Agência Brasil e Federal Reserve podem ter um trecho curto porque a licença consultada permite o uso com crédito. As outras fontes ficam em título e link até os termos serem lidos.",
          "Um dado que não veio da fonte não é preenchido. O espaço mostra indisponível ou o último valor com o horário.",
        ],
      },
    ],
  },
  {
    slug: "correcoes",
    titulo: "Correções",
    descricao: "Como pedir a correção de um título ou de uma cotação.",
    blocos: [
      {
        texto: [
          "Se um título, uma categoria ou uma cotação estiver errada, o caminho é o contato do portal. O e-mail ainda não foi publicado; até lá, o canal público é o YouTube @OMercadoTV.",
          "Correção de matéria de terceiro é feita no veículo original. Aqui dá para tirar uma fonte do agregador desligando o item em news-sources.config.ts.",
          "Esta página não lista correções anteriores porque ainda não houve nenhuma registrada.",
        ],
      },
    ],
  },
  {
    slug: "transparencia",
    titulo: "Transparência",
    descricao: "O que é automático, o que é widget e o que o portal não faz.",
    blocos: [
      {
        texto: [
          "Automático: leitura dos feeds, deduplicação, fuso de Brasília, preços de BTC, ETH e SOL na Binance, câmbio na AwesomeAPI com reserva na PTAX, Selic meta na série 432 do Banco Central, índice de medo e ganância da alternative.me e o ID do vídeo no feed Atom do YouTube.",
          "Widget, no navegador de quem visita: índices, commodities, gráfico e calendário econômico da TradingView. O portal não extrai esses números para uma base própria.",
          "Não feito: recomendação de investimento, conta de usuário, paywall, notícia inventada, cotação simulada e medição de audiência.",
          "O uso comercial dos widgets da TradingView e o termo da Binance para exibir preço em site com anúncio não foram confirmados por escrito. Estão registrados como pendência em docs/MARKETS.md.",
        ],
      },
    ],
  },
  {
    slug: "aviso-de-riscos",
    titulo: "Aviso de riscos financeiros",
    descricao: "Limites do que o portal mostra sobre mercado.",
    blocos: [
      {
        texto: [
          "Informação de mercado não é recomendação de compra, venda ou manutenção de ativo. Decisão de investimento é de quem lê, com a análise e o perfil de risco da própria pessoa.",
          "Cripto, câmbio, bolsa e commodity oscilam e podem gerar perda. Preço atrasado ou de fechamento não serve como ordem de mercado.",
          "A PTAX é a taxa oficial de fechamento do Banco Central, não o dólar de balcão. O widget da TradingView pode mostrar índice e commodity com atraso.",
          "O player ao vivo é o do YouTube. O que é dito na transmissão não é endossado automaticamente por este texto.",
        ],
      },
    ],
  },
];

export function paginaPorSlug(slug: string): PaginaInstitucional | undefined {
  return paginas.find((pagina) => pagina.slug === slug);
}
