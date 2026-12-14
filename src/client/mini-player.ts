export const LIMIAR_VOLTA = 0.4;

export function deveReduzir(estado: {
  pronto: boolean;
  dispensado: boolean;
  visivel: boolean;
}): boolean {
  return estado.pronto && !estado.dispensado && !estado.visivel;
}

export function slotVisivel(entrada: {
  intersectionRatio: number;
  intersectionRect: { height: number };
  boundingClientRect: { height: number };
  rootBounds: { height: number } | null;
}): boolean {
  if (entrada.intersectionRatio >= LIMIAR_VOLTA) return true;
  const janela = entrada.rootBounds?.height ?? 0;
  const caixa = entrada.boundingClientRect.height;
  return (
    janela > 0 &&
    caixa > janela &&
    entrada.intersectionRect.height >= janela * LIMIAR_VOLTA
  );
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

function sairDoPip(): void {
  const doc = document as Document & {
    pictureInPictureElement?: Element | null;
    exitPictureInPicture?: () => Promise<void>;
  };
  if (!doc.pictureInPictureElement || !doc.exitPictureInPicture) return;
  void doc.exitPictureInPicture().catch(() => {
    /* o navegador já encerrou o PiP */
  });
}

/** Move o mesmo nó do player para o canto, sem recriar o iframe. */
export function ligarMiniPlayer(
  raiz: HTMLElement,
  frame: HTMLElement,
  stage: HTMLElement,
): void {
  let dispensado = false;
  let reduzido = false;
  let visivel = true;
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

  const soltar = (): void => {
    if (!reduzido) return;
    frame.append(stage);
    reduzido = false;
    dock.hidden = true;
    frame.style.minHeight = "";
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
    if (visivel) {
      soltar();
      dispensado = false;
      sairDoPip();
      return;
    }
    if (
      deveReduzir({
        pronto: raiz.dataset.playerPronto === "1",
        dispensado,
        visivel: false,
      })
    ) {
      prender();
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const entrada = entries[entries.length - 1];
      if (!entrada) return;
      visivel = slotVisivel(entrada);
      sincronizar();
    },
    { threshold: [0, LIMIAR_VOLTA] },
  );
  observer.observe(frame);
  raiz.addEventListener("omercado:player-pronto", sincronizar);

  fechar.addEventListener("click", () => {
    dispensado = true;
    const ativo = document.activeElement;
    soltar();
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
