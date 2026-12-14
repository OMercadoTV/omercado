export function jaNoAr(pubDate: Date, agora: Date): boolean {
  return pubDate.getTime() <= agora.getTime();
}
