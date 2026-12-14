export function deveReduzir(estado: {
  pronto: boolean;
  dispensado: boolean;
  visivel: boolean;
}): boolean {
  return estado.pronto && !estado.dispensado && !estado.visivel;
}

function reduzMovimento(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function botao(rotulo: string, nome: string): HTMLButtonElement {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "omercado-mini-btn";
  el.textContent = rotulo;
  el.setAttribute("aria-label", nome);
  return el;
}

/** Move o mesmo nó do player para o canto, sem recriar o iframe. */
export function ligarMiniPlayer(
  raiz: HTMLElement,
  frame: HTMLElement,
  stage: HTMLElement,
): void {
  let dispensado = false;
  let reduzido = false;
  const dock = document.createElement("div");
  dock.className = "omercado-mini";
  dock.hidden = true;
  dock.setAttribute("role", "region");
  dock.setAttribute("aria-label", "Player reduzido da transmissão");
  const video = document.createElement("div");
  video.className = "omercado-mini-video";
  const barra = document.createElement("div");
  barra.className = "omercado-mini-bar";
  const expandir = botao("Topo", "Voltar o player ao lugar da transmissão");
  const fechar = botao("X", "Fechar o player reduzido");
  barra.append(expandir, fechar);
  dock.append(video, barra);
  document.body.append(dock);

  const visivel = (): boolean => {
    const rect = frame.getBoundingClientRect();
    const altura = window.innerHeight;
    if (rect.width <= 0 || rect.height <= 0) return true;
    if (rect.bottom <= 0 || rect.top >= altura) return false;
    // Player alto: reduz quando a maior parte já saiu por cima.
    if (rect.top < 0 && rect.bottom < altura * 0.55) return false;
    return true;
  };

  const soltar = (): void => {
    if (!reduzido) return;
    frame.append(stage);
    frame.style.minHeight = "";
    dock.hidden = true;
    reduzido = false;
  };

  const prender = (): void => {
    if (reduzido) return;
    const altura = frame.getBoundingClientRect().height;
    if (altura > 0) frame.style.minHeight = `${Math.round(altura)}px`;
    video.replaceChildren(stage);
    dock.hidden = false;
    reduzido = true;
  };

  const sincronizar = (): void => {
    const reduzir = deveReduzir({
      pronto: raiz.dataset.playerPronto === "1",
      dispensado,
      visivel: visivel(),
    });
    if (reduzir) prender();
    else if (!dispensado) soltar();
  };

  const observer = new IntersectionObserver(() => sincronizar());
  observer.observe(frame);
  raiz.addEventListener("omercado:player-pronto", sincronizar);

  fechar.addEventListener("click", () => {
    dispensado = true;
    const ativo = document.activeElement;
    soltar();
    observer.disconnect();
    dock.hidden = true;
    if (ativo instanceof Node && dock.contains(ativo)) {
      frame.tabIndex = -1;
      frame.focus();
    }
  });

  expandir.addEventListener("click", () => {
    frame.scrollIntoView({
      behavior: reduzMovimento() ? "auto" : "smooth",
      block: "center",
    });
    frame.tabIndex = -1;
    frame.focus();
  });

  dock.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || dispensado) return;
    event.preventDefault();
    fechar.click();
  });
}
