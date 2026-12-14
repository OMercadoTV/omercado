export const FUSO_BRASILIA = "America/Sao_Paulo";

export interface BrasiliaStamp {
  iso: string;
  hora: string;
  data: string;
  dataHora: string;
}

function partsInZone(date: Date, timeZone: string): Record<string, string> {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  return Object.fromEntries(
    formatter.formatToParts(date).map((part) => [part.type, part.value]),
  );
}

function offsetMinutes(date: Date, timeZone: string): number {
  const parts = partsInZone(date, timeZone);
  let hour = Number(parts.hour);
  if (hour === 24) hour = 0;
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    hour,
    Number(parts.minute),
    Number(parts.second),
  );
  return Math.round((asUtc - date.getTime()) / 60000);
}

function pad(value: number): string {
  return String(Math.trunc(Math.abs(value))).padStart(2, "0");
}

/** Converte um instante para o relógio de Brasília, com offset explícito. */
export function formatBrasilia(date: Date): BrasiliaStamp {
  const parts = partsInZone(date, FUSO_BRASILIA);
  let hour = Number(parts.hour);
  if (hour === 24) hour = 0;
  const offset = offsetMinutes(date, FUSO_BRASILIA);
  const sign = offset >= 0 ? "+" : "-";
  const iso = `${parts.year}-${parts.month}-${parts.day}T${pad(hour)}:${parts.minute}:${parts.second}${sign}${pad(Math.floor(Math.abs(offset) / 60))}:${pad(Math.abs(offset) % 60)}`;
  const data = `${parts.day}/${parts.month}/${parts.year}`;
  const hora = `${pad(hour)}:${parts.minute}`;
  return { iso, hora, data, dataHora: `${data} ${hora}` };
}

/**
 * Lê datas de feed. Sem fuso, o padrão é UTC (servidores).
 * Passe America/Sao_Paulo só quando a fonte publica o relógio local sem offset.
 */
export function parseFeedDate(
  input: string,
  naiveZone: "UTC" | "America/Sao_Paulo" = "UTC",
): Date | null {
  const value = input.trim();
  if (!value || value.length > 80) return null;
  const naive = value.match(
    /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})(?::(\d{2}))?$/,
  );
  if (naive) {
    const seconds = naive[3] ?? "00";
    const suffix = naiveZone === "UTC" ? "Z" : "-03:00";
    const parsed = Date.parse(`${naive[1]}T${naive[2]}:${seconds}${suffix}`);
    return Number.isNaN(parsed) ? null : new Date(parsed);
  }
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return null;
  return new Date(parsed);
}

/** "2026-12-14 13:02:24.838" publicado pelo BCB, no relógio de Brasília. */
export function parseBrasiliaLocal(input: string): Date | null {
  const match = input
    .trim()
    .match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})/);
  if (!match) return null;
  const parsed = Date.parse(`${match[1]}T${match[2]}-03:00`);
  return Number.isNaN(parsed) ? null : new Date(parsed);
}

export function brasiliaDateParts(date: Date): {
  ano: string;
  mes: string;
  dia: string;
} {
  const parts = partsInZone(date, FUSO_BRASILIA);
  return {
    ano: parts.year ?? "",
    mes: parts.month ?? "",
    dia: parts.day ?? "",
  };
}
