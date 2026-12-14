/**
 * Paleta do brand board. O vermelho do selo AO VIVO não tem hex impresso no
 * quadro; #E10600 é o vermelho sólido usado só nesse selo e na tarja URGENTE.
 */
export const theme = {
  cores: {
    preto: "#000000",
    cinzaEscuro: "#1A1A1A",
    cinzaMedio: "#6B6B6B",
    cinzaClaro: "#D9D9D9",
    branco: "#FFFFFF",
    aoVivo: "#E10600",
  },
  raioPx: 2,
  fonte: "Montserrat",
  pesos: [400, 500, 600, 700, 800, 900],
  armazenamentoTema: "omercado-tema",
  temaPadrao: "dark",
} as const;
