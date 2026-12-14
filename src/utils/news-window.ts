export function dentroDe48h(data: Date, agora = new Date()): boolean {
  return (
    agora.getTime() - data.getTime() <= 48 * 60 * 60 * 1000 &&
    data.getTime() <= agora.getTime() + 60_000
  );
}
