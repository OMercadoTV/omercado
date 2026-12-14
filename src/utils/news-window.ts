function diaBrasilia(data: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(data);
}

export function dentroDe48h(data: Date, agora = new Date()): boolean {
  const idade = agora.getTime() - data.getTime();
  if (idade > 48 * 60 * 60 * 1000) return false;
  if (idade >= -60_000) return true;
  return diaBrasilia(data) === diaBrasilia(agora);
}
