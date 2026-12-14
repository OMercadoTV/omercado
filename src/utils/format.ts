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

export function dataHoraDeIso(iso: string | null): string {
  if (!iso) return "";
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/);
  if (!match) return iso;
  return `${match[3]}/${match[2]} ${match[4]}`;
}
