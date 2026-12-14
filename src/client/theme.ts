const CHAVE = "omercado-tema";

export function iniciarTema(): void {
  const botao = document.querySelector<HTMLButtonElement>(
    "[data-theme-toggle]",
  );
  const aplicar = (tema: "dark" | "light") => {
    document.documentElement.dataset.theme = tema;
    if (botao) {
      botao.textContent = tema === "dark" ? "Claro" : "Escuro";
      botao.setAttribute("aria-pressed", tema === "dark" ? "true" : "false");
      botao.setAttribute(
        "aria-label",
        tema === "dark" ? "Ativar tema claro" : "Ativar tema escuro",
      );
    }
    document.dispatchEvent(new CustomEvent("omercado:theme", { detail: tema }));
  };
  const atual =
    document.documentElement.dataset.theme === "light" ? "light" : "dark";
  aplicar(atual);
  botao?.addEventListener("click", () => {
    const proximo =
      document.documentElement.dataset.theme === "light" ? "dark" : "light";
    try {
      localStorage.setItem(CHAVE, proximo);
    } catch {
      /* armazenamento bloqueado: o tema vale só nesta visita */
    }
    aplicar(proximo);
  });
}
