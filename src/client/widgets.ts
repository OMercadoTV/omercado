interface TvRoot extends HTMLElement {
  dataset: DOMStringMap & {
    tvScript?: string;
    tvConfig?: string;
    tvTheme?: string;
  };
}

function montar(root: TvRoot): void {
  const scriptName = root.dataset.tvScript;
  const bruto = root.dataset.tvConfig;
  if (!scriptName || !bruto) return;
  let config: Record<string, unknown> = {};
  try {
    config = JSON.parse(bruto) as Record<string, unknown>;
  } catch {
    return;
  }
  const pedido = root.dataset.tvTheme;
  config.colorTheme =
    pedido === "light" || pedido === "dark"
      ? pedido
      : document.documentElement.dataset.theme === "light"
        ? "light"
        : "dark";
  const aviso = root.querySelector("p")?.textContent ?? "";
  root.replaceChildren();
  const container = document.createElement("div");
  container.className = "tradingview-widget-container";
  const widget = document.createElement("div");
  widget.className = "tradingview-widget-container__widget";
  const script = document.createElement("script");
  script.src = `https://s3.tradingview.com/external-embedding/${scriptName}`;
  script.async = true;
  script.text = JSON.stringify(config);
  container.append(widget, script);
  root.append(container);
  if (aviso) {
    const nota = document.createElement("p");
    nota.className = "px-3 py-1 text-[10px] text-muted";
    nota.textContent = aviso;
    root.append(nota);
  }
}

export function iniciarWidgets(): void {
  const pintar = () => {
    for (const root of document.querySelectorAll<TvRoot>("[data-tv-root]"))
      montar(root);
  };
  pintar();
  document.addEventListener("omercado:theme", pintar);
}
