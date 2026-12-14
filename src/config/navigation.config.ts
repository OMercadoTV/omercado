export interface NavItem {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
}

export const navigation: NavItem[] = [
  { label: "Início", href: "/" },
  { label: "TV ao Vivo", href: "/tv" },
  { label: "Últimas Notícias", href: "/noticias" },
  {
    label: "Mercados",
    href: "/mercados",
    children: [
      { label: "Panorama", href: "/mercados" },
      { label: "Câmbio", href: "/mercados#cambio" },
      { label: "Índices", href: "/mercados#indices" },
      { label: "Commodities", href: "/mercados#commodities" },
    ],
  },
  {
    label: "Economia",
    href: "/economia",
    children: [
      { label: "Brasil", href: "/economia" },
      { label: "Indicadores", href: "/economia#indicadores" },
    ],
  },
  { label: "Política", href: "/politica" },
  { label: "Internacional", href: "/internacional" },
  {
    label: "Criptomoedas",
    href: "/criptomoedas",
    children: [
      { label: "Cotações", href: "/criptomoedas" },
      { label: "Medo e ganância", href: "/criptomoedas#medo-e-ganancia" },
    ],
  },
  { label: "Investimentos", href: "/investimentos" },
  { label: "Negócios", href: "/negocios" },
  { label: "Calendário Econômico", href: "/calendario" },
  { label: "Ferramentas", href: "/ferramentas" },
];

export const institucional = [
  { label: "Quem somos", href: "/quem-somos" },
  { label: "Contato", href: "/contato" },
  { label: "Anuncie conosco", href: "/anuncie" },
  { label: "Política editorial", href: "/politica-editorial" },
  { label: "Correções", href: "/correcoes" },
  { label: "Transparência", href: "/transparencia" },
  { label: "Aviso de riscos", href: "/aviso-de-riscos" },
  { label: "Privacidade", href: "/privacidade" },
  { label: "Cookies", href: "/cookies" },
  { label: "Termos", href: "/termos" },
] as const;
