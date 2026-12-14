export interface NavItem {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
}

export const navigation: NavItem[] = [
  { label: "Mercados", href: "/mercados" },
  { label: "Economia", href: "/economia" },
  { label: "Política", href: "/politica" },
  { label: "Internacional", href: "/internacional" },
  { label: "Criptomoedas", href: "/criptomoedas" },
  { label: "Investimentos", href: "/investimentos" },
  { label: "Negócios", href: "/negocios" },
  { label: "Tecnologia", href: "/tecnologia" },
  { label: "Curiosidades", href: "/curiosidades" },
];

export const redacao = [
  { label: "Quem somos", href: "/equipe" },
  { label: "Sobre", href: "/sobre" },
  { label: "Expediente", href: "/expediente" },
  { label: "Política editorial", href: "/politica-editorial" },
  { label: "Correções", href: "/correcoes" },
] as const;

export const institucional = [
  { label: "Quem somos", href: "/equipe" },
  { label: "Contato", href: "/contato" },
  { label: "Anuncie conosco", href: "/anuncie" },
  { label: "Política editorial", href: "/politica-editorial" },
  { label: "Expediente", href: "/expediente" },
  { label: "Correções", href: "/correcoes" },
  { label: "Transparência", href: "/transparencia" },
  { label: "Aviso de riscos", href: "/aviso-de-riscos" },
  { label: "Privacidade", href: "/privacidade" },
  { label: "Cookies", href: "/cookies" },
  { label: "Termos", href: "/termos" },
] as const;
