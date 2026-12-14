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
    descricao: "O portal O Mercado TV.",
    blocos: [
      {
        texto: [
          "O Mercado TV é um portal de notícias de economia, com transmissão ao vivo do canal @OMercadoTV.",
          "As reportagens são da redação. O vídeo continua no YouTube.",
        ],
      },
    ],
  },
  {
    slug: "contato",
    titulo: "Contato",
    descricao: "Como falar com a redação.",
    blocos: [
      {
        texto: [
          "O canal da redação é o YouTube @OMercadoTV.",
          "O e-mail de contato será publicado nesta página quando estiver definido.",
        ],
      },
    ],
  },
  {
    slug: "anuncie",
    titulo: "Anuncie conosco",
    descricao: "Como anunciar no O Mercado TV.",
    blocos: [
      {
        texto: [
          "Os espaços de anúncio ficam no topo, no meio da matéria, na lateral e no rodapé.",
          "A tabela comercial e o e-mail de publicidade serão publicados quando estiverem definidos.",
        ],
      },
    ],
  },
  {
    slug: "privacidade",
    titulo: "Privacidade",
    descricao: "O que o site guarda no navegador.",
    blocos: [
      {
        titulo: "O que o portal guarda",
        texto: [
          "O navegador pode guardar a preferência de tema claro ou escuro e a última atualização de cotações, para o caso de a conexão cair.",
          "Não há cadastro, senha nem newsletter. O portal não pede nome, e-mail ou documento.",
        ],
      },
      {
        titulo: "Terceiros",
        texto: [
          "O vídeo do YouTube e os gráficos de mercado podem gravar cookies desses serviços quando aparecem na página.",
          "Não há medição de audiência ligada. Se isso mudar, esta página será atualizada.",
        ],
      },
    ],
  },
  {
    slug: "cookies",
    titulo: "Cookies",
    descricao: "Cookies do site e de serviços de vídeo e gráficos.",
    blocos: [
      {
        texto: [
          "O portal não grava cookie próprio. A preferência de tema fica guardada no navegador, sem cookie.",
          "YouTube e os gráficos de mercado podem gravar cookies quando aparecem na página. Isso também está na política de privacidade.",
          "Não há aviso de cookies de publicidade porque o site não usa rastreador próprio de anúncio.",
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
          "O Mercado TV não republica manchete, resumo nem link de feed de outro veículo. O que está no site foi escrito pela redação.",
          "Cotações de câmbio e de criptomoedas podem ter atraso. Gráficos de bolsa e de commodities também.",
          "O site pode ficar fora do ar sem aviso prévio.",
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
          "A home e as editorias listam só reportagem escrita pela redação do O Mercado TV.",
          "Cotações e a agenda trazem a fonte ao lado do número ou da data.",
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
          "Correção de reportagem nossa é pedida pelo contato do portal e registrada nesta página quando houver.",
          "Esta página não lista correções anteriores porque ainda não houve nenhuma registrada.",
        ],
      },
    ],
  },
  {
    slug: "transparencia",
    titulo: "Transparência",
    descricao: "De onde vêm os números e o vídeo.",
    blocos: [
      {
        texto: [
          "Câmbio, criptomoedas, Selic, CDI e IPCA são atualizados automaticamente. A fonte aparece ao lado do número.",
          "Gráficos de bolsa, commodities e o calendário internacional aparecem na própria página, com a fonte indicada.",
          "O vídeo ao vivo é o do canal no YouTube.",
          "O portal não faz recomendação de investimento e não publica cotação inventada.",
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
          "O dólar em reais pode ser o fechamento do Banco Central, diferente do preço de balcão. Bolsa e commodities também podem aparecer com atraso.",
          "A transmissão ao vivo é a do canal no YouTube. O que é dito nela não é posição do portal.",
        ],
      },
    ],
  },
];

export function paginaPorSlug(slug: string): PaginaInstitucional | undefined {
  return paginas.find((pagina) => pagina.slug === slug);
}
