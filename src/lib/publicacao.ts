export function jaNoAr(pubDate: Date, agora: Date): boolean {
  return pubDate.getTime() <= agora.getTime();
}

/** Rebuilds that publish the next article. UTC, which is Rio Branco (UTC−5) from 06:00 through 23:30. */
export const CRONS_PUBLICACAO = ["0,30 0-4 * * *", "0,30 11-23 * * *"] as const;

export function ehCronPublicacao(cron: string): boolean {
  return (CRONS_PUBLICACAO as readonly string[]).includes(cron);
}

/** Minutes from midnight in America/Rio_Branco for one UTC clock time. */
export function minutosRioBranco(horaUtc: number, minutoUtc: number): number {
  let total = horaUtc * 60 + minutoUtc - 5 * 60;
  if (total < 0) total += 24 * 60;
  return total;
}

export function horariosRioBranco(): number[] {
  const horas = [
    0, 1, 2, 3, 4, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
  ];
  const marcas: number[] = [];
  for (const hora of horas) {
    for (const minuto of [0, 30]) marcas.push(minutosRioBranco(hora, minuto));
  }
  marcas.sort((a, b) => a - b);
  return marcas;
}
