const numero = new Intl.NumberFormat("pt-BR");

export function formatPreco(valor: number, decimais: number): string {
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: decimais,
    maximumFractionDigits: decimais,
  }).format(valor);
}

export function formatPercentual(valor: number): string {
  const absoluto = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(valor));
  if (valor > 0) return `+${absoluto}%`;
  if (valor < 0) return `-${absoluto}%`;
  return `${absoluto}%`;
}

export function formatInteiro(valor: number): string {
  return numero.format(valor);
}

export function horaDeIso(iso: string | null): string {
  if (!iso) return "";
  const match = iso.match(/T(\d{2}:\d{2})/);
  return match?.[1] ?? "";
}

export function horaBrasilia(data: Date): string {
  return data.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  });
}

export function horaPortal(iso: string | null): string {
  const hora = horaDeIso(iso);
  const match = hora.match(/^(\d{2}):(\d{2})$/);
  if (!match) return hora;
  return `${match[1]}h${match[2]}`;
}

export function fonteParaLeitor(fonte: string): string {
  const texto = fonte.toLowerCase();
  if (
    texto.includes("banco central") ||
    texto.includes("ptax") ||
    texto.includes("sgs") ||
    texto.includes("olinda") ||
    texto.includes("bcb")
  ) {
    return "Banco Central";
  }
  if (texto.includes("ibge")) return "IBGE";
  if (texto.includes("federal reserve")) return "Federal Reserve";
  if (texto.includes("tradingview")) return "TradingView";
  return "Mercado";
}

export function dataHoraDeIso(iso: string | null): string {
  if (!iso) return "";
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/);
  if (!match) return iso;
  return `${match[3]}/${match[2]} ${match[4]}`;
}
