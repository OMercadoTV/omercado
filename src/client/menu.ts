export function iniciarMenu(): void {
  const botao = document.querySelector<HTMLButtonElement>("[data-menu-button]");
  const painel = document.querySelector<HTMLElement>("[data-menu-panel]");
  if (!botao || !painel) return;
  botao.addEventListener("click", () => {
    const aberto = botao.getAttribute("aria-expanded") === "true";
    botao.setAttribute("aria-expanded", aberto ? "false" : "true");
    painel.classList.toggle("hidden", aberto);
  });
}
