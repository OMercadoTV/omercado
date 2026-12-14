export function iniciarTicker(): void {
  const viewport = document.querySelector<HTMLElement>(
    "[data-ticker-viewport]",
  );
  const track = document.querySelector<HTMLElement>("[data-ticker-track]");
  const prev = document.querySelector<HTMLButtonElement>("[data-ticker-prev]");
  const next = document.querySelector<HTMLButtonElement>("[data-ticker-next]");
  if (!viewport || !track) return;
  const reduzido = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (reduzido) {
    viewport.classList.add("is-manual");
    const passo = () => Math.max(160, viewport.clientWidth * 0.6);
    prev?.addEventListener("click", () =>
      viewport.scrollBy({ left: -passo() }),
    );
    next?.addEventListener("click", () => viewport.scrollBy({ left: passo() }));
    return;
  }
  let offset = 0;
  let pausado = false;
  let ultimo = performance.now();
  const velocidade = 36;
  const quadro = (agora: number) => {
    const dt = Math.min(48, agora - ultimo);
    ultimo = agora;
    const largura = track.scrollWidth / 2;
    if (!pausado && largura > viewport.clientWidth) {
      offset = (offset + (velocidade * dt) / 1000) % largura;
      track.style.transform = `translate3d(${-offset}px,0,0)`;
    }
    requestAnimationFrame(quadro);
  };
  const pausar = () => {
    pausado = true;
  };
  const seguir = () => {
    pausado = false;
  };
  viewport.addEventListener("mouseenter", pausar);
  viewport.addEventListener("mouseleave", seguir);
  viewport.addEventListener("focusin", pausar);
  viewport.addEventListener("focusout", seguir);
  viewport.addEventListener("touchstart", pausar, { passive: true });
  viewport.addEventListener("touchend", () => window.setTimeout(seguir, 1200));
  const saltar = (direcao: number) => {
    pausar();
    const largura = track.scrollWidth / 2;
    offset = (offset + direcao * 180 + largura) % largura;
    track.style.transform = `translate3d(${-offset}px,0,0)`;
    window.setTimeout(seguir, 1600);
  };
  prev?.addEventListener("click", () => saltar(-1));
  next?.addEventListener("click", () => saltar(1));
  requestAnimationFrame(quadro);
}
