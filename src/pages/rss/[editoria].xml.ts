import type { APIRoute } from "astro";
import { site } from "../../config/site.config.ts";
import { materiasPublicadas, rotuloEditoria } from "../../lib/materias.ts";

export function getStaticPaths() {
  return Object.keys(rotuloEditoria).map((editoria) => ({
    params: { editoria },
  }));
}

export const GET: APIRoute = async ({ params }) => {
  const editoria = params.editoria ?? "";
  const nome = rotuloEditoria[editoria] ?? editoria;
  const itens = (await materiasPublicadas()).filter(
    (item) => item.data.section === editoria && !item.data.draft,
  );
  const corpo = itens
    .map((item) => {
      const link = new URL(
        `/${item.data.section}/${item.id}`,
        site.url,
      ).toString();
      return `<item><title>${escapeXml(item.data.title)}</title><link>${link}</link><pubDate>${item.data.pubDate.toUTCString()}</pubDate><description>${escapeXml(item.data.description)}</description></item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${site.nome} — ${nome}</title><link>${site.url}</link><description>Reportagens próprias de ${nome}. Não inclui manchetes de terceiros.</description>${corpo}</channel></rss>`;
  return new Response(xml, {
    headers: { "content-type": "application/rss+xml; charset=utf-8" },
  });
};

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
