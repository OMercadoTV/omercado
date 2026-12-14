const formato = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  weekday: "short",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

export function iniciarRelogio(): void {
  const pintar = () => {
    const texto = `${formato.format(new Date())} BRT`;
    for (const el of document.querySelectorAll<HTMLElement>("[data-clock]"))
      el.textContent = texto;
  };
  pintar();
  window.setInterval(pintar, 1000);
}
