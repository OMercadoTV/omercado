import { ligarMiniPlayer } from "./mini-player.ts";

interface YtPlayer {
  destroy: () => void;
  mute: () => void;
  playVideo: () => void;
}

interface YtNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string;
      host?: string;
      width?: string;
      height?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YtPlayer }) => void;
        onError?: (event: { data?: number }) => void;
      };
    },
  ) => YtPlayer;
}

declare global {
  interface Window {
    YT?: YtNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

function carregarApi(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error("api")), 8000);
    const anterior = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timer);
      anterior?.();
      resolve();
    };
    if (!document.querySelector("script[data-yt-iframe-api]")) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.dataset.ytIframeApi = "1";
      document.head.append(script);
    }
  });
}

function indisponivel(stage: HTMLElement, canalUrl: string): void {
  stage.replaceChildren();
  const caixa = document.createElement("div");
  caixa.className = "flex h-full items-center justify-center px-6 text-center";
  const titulo = document.createElement("p");
  titulo.className = "text-lg font-semibold";
  titulo.textContent = "Transmissão indisponível";
  const link = document.createElement("a");
  link.href = canalUrl;
  link.rel = "noopener noreferrer";
  link.className =
    "mt-3 inline-block border border-white px-3 py-1.5 text-[12px] font-semibold uppercase";
  link.textContent = "Abrir o canal no YouTube";
  const bloco = document.createElement("div");
  bloco.append(titulo, link);
  caixa.append(bloco);
  stage.append(caixa);
}

async function tocar(
  raiz: HTMLElement,
  videoId: string,
  titulo: string,
): Promise<void> {
  const stage = raiz.querySelector<HTMLElement>("[data-player-stage]");
  if (!stage) return;
  const facade = stage.querySelector<HTMLElement>("[data-player-facade]");
  const host = document.createElement("div");
  host.className = "absolute inset-0";
  stage.append(host);
  const falhou = (codigo?: number) => {
    host.remove();
    const nota = raiz.querySelector<HTMLElement>("[data-player-note]");
    if (nota) {
      nota.textContent =
        codigo === 100 || codigo === 101 || codigo === 150
          ? `O YouTube não liberou o embed de “${titulo}” neste navegador. Use o botão ao lado.`
          : `O embed de “${titulo}” não iniciou. Use Reconectar ou abrir no YouTube.`;
    }
  };
  try {
    await carregarApi();
    if (!window.YT?.Player) throw new Error("sem api");
    const player = new window.YT.Player(host, {
      videoId,
      host: "https://www.youtube-nocookie.com",
      width: "100%",
      height: "100%",
      playerVars: {
        autoplay: 1,
        mute: 1,
        rel: 0,
        playsinline: 1,
        modestbranding: 1,
      },
      events: {
        onReady: (event) => {
          facade?.remove();
          raiz.dataset.playerPronto = "1";
          raiz.dispatchEvent(new Event("omercado:player-pronto"));
          try {
            event.target.mute();
            event.target.playVideo();
          } catch {
            /* o player do YouTube mostra o próprio botão se o autoplay for bloqueado */
          }
        },
        onError: (event) => falhou(event?.data),
      },
    });
    raiz.dataset.playerInstance = "1";
    host.addEventListener("omercado:destroy", () => player.destroy(), {
      once: true,
    });
  } catch {
    falhou();
  }
}

export function iniciarPlayer(): void {
  for (const raiz of document.querySelectorAll<HTMLElement>("[data-player]")) {
    const frame = raiz.querySelector<HTMLElement>("[data-player-frame]");
    const stage = raiz.querySelector<HTMLElement>("[data-player-stage]");
    if (frame && stage) ligarMiniPlayer(raiz, frame, stage);
    const tituloEl = raiz.querySelector<HTMLElement>("[data-player-title]");
    const badge = raiz.querySelector<HTMLElement>("[data-player-badge]");
    const nota = raiz.querySelector<HTMLElement>("[data-player-note]");
    const youtube = raiz.querySelector<HTMLAnchorElement>(
      "[data-player-youtube]",
    );
    let atual = raiz.dataset.videoId || "";
    let titulo = raiz.dataset.title || "O Mercado TV";

    const pintarMeta = (
      aoVivo: boolean,
      fallback: boolean,
      texto: string,
      aviso: string,
    ) => {
      if (tituloEl) tituloEl.textContent = texto;
      if (badge) {
        badge.textContent = aoVivo
          ? "AO VIVO"
          : fallback
            ? "Último vídeo"
            : "TV";
        badge.className = aoVivo
          ? "bg-live px-1.5 py-0.5 text-[10px] font-bold uppercase text-white"
          : "border border-white/40 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#D9D9D9]";
      }
      if (nota) nota.textContent = aviso;
      if (youtube)
        youtube.href = atual
          ? `https://www.youtube.com/watch?v=${atual}`
          : raiz.dataset.channelUrl || youtube.href;
    };

    const carregar = () => {
      if (!stage) return;
      if (!atual) {
        indisponivel(
          stage,
          raiz.dataset.channelUrl || "https://www.youtube.com/@OMercadoTV",
        );
        return;
      }
      void tocar(raiz, atual, titulo);
    };

    const facade = raiz.querySelector<HTMLButtonElement>(
      "[data-player-facade]",
    );
    const economiza = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection?.saveData;
    const navegadorAutomatico = navigator.webdriver === true;
    if (
      !economiza &&
      !navegadorAutomatico &&
      atual &&
      "IntersectionObserver" in window &&
      frame
    ) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer.disconnect();
            carregar();
          }
        },
        { rootMargin: "200px" },
      );
      observer.observe(frame);
    }
    facade?.addEventListener("click", carregar);

    raiz
      .querySelector("[data-player-retry]")
      ?.addEventListener("click", carregar);
    raiz.querySelector("[data-player-full]")?.addEventListener("click", () => {
      const alvo = frame ?? raiz;
      if (document.fullscreenElement) void document.exitFullscreen();
      else void alvo.requestFullscreen?.();
    });
    raiz
      .querySelector("[data-player-share]")
      ?.addEventListener("click", async () => {
        const url = atual
          ? `https://www.youtube.com/watch?v=${atual}`
          : raiz.dataset.channelUrl || "";
        const botao = raiz.querySelector<HTMLButtonElement>(
          "[data-player-share]",
        );
        try {
          if (navigator.share) await navigator.share({ title: titulo, url });
          else if (navigator.clipboard) {
            await navigator.clipboard.writeText(url);
            if (botao) botao.textContent = "Link copiado";
          }
        } catch {
          if (botao) botao.textContent = "Compartilhar";
        }
      });

    for (const botao of raiz.querySelectorAll<HTMLButtonElement>(
      "[data-channel]",
    )) {
      botao.addEventListener("click", () => {
        atual = botao.dataset.videoId || "";
        titulo = botao.dataset.title || "O Mercado TV";
        raiz.dataset.videoId = atual;
        pintarMeta(
          botao.dataset.live === "1",
          botao.dataset.fallback === "1",
          titulo,
          botao.dataset.note || "",
        );
        for (const outro of raiz.querySelectorAll<HTMLButtonElement>(
          "[data-channel]",
        )) {
          const ligado = outro === botao;
          outro.setAttribute("aria-pressed", ligado ? "true" : "false");
          outro.className = ligado
            ? "border border-white bg-white px-2 py-1 text-[11px] font-semibold uppercase text-black"
            : "border border-white/30 px-2 py-1 text-[11px] font-semibold uppercase";
        }
        carregar();
      });
    }
  }
}
