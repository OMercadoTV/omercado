export interface Autor {
  slug: string;
  nome: string;
  nomeExibido: string;
  honorificSuffix?: string;
  cargo: string;
  formacao: string;
  bio: string;
  foto: string;
  fotoAssinatura: string;
  alt: string;
  editorias: string[];
  jobTitle: string;
}

export const autores: Autor[] = [
  {
    slug: "alexandre-santos",
    nome: "Alexandre Santos",
    nomeExibido: "Alexandre Santos",
    cargo:
      "CEO da AluguCarro, CRO da Vellora Wallet, engenheiro civil, especialista em DeFi e certificado pela ANCORD",
    formacao: "Engenheiro civil. Certificado pela ANCORD.",
    bio: "Alexandre Santos é CEO da AluguCarro, CRO da Vellora Wallet, engenheiro civil, especialista em DeFi e certificado pela ANCORD.",
    foto: "/autores/alexandre-santos.webp",
    fotoAssinatura: "/autores/alexandre-santos-assinatura.webp",
    alt: "Alexandre Santos",
    editorias: [
      "Mercados",
      "Economia",
      "Internacional",
      "Criptomoedas",
      "Investimentos",
      "Negócios",
      "Curiosidades",
    ],
    jobTitle:
      "CEO da AluguCarro, CRO da Vellora Wallet, engenheiro civil, especialista em DeFi e certificado pela ANCORD",
  },
  {
    slug: "sara-oliveira",
    nome: "Sara Oliveira",
    nomeExibido: "Sara Oliveira, DMPC™",
    honorificSuffix: "DMPC™",
    cargo: "Fundadora da Oli Assessorias",
    formacao: "Digital Marketing Professional Certificate (DMPC™)",
    bio: "Sara Oliveira desenvolve estratégias de posicionamento e presença digital, transformando experiências e conhecimentos em marcas pessoais relevantes e autênticas. Atua no diagnóstico e definição de posicionamento, planejamento de conteúdo, construção de narrativas, direção criativa e análise de resultados. Une estratégia, comunicação e relacionamento para fortalecer marcas e gerar conexão com seus públicos e objetivos de negócio.",
    foto: "/autores/sara-oliveira.webp",
    fotoAssinatura: "/autores/sara-oliveira-assinatura.webp",
    alt: "Sara Oliveira",
    editorias: ["Política", "Tecnologia"],
    jobTitle: "Fundadora da Oli Assessorias",
  },
];

export function autorPorSlug(slug: string): Autor | undefined {
  return autores.find((autor) => autor.slug === slug);
}
