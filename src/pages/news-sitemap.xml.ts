import type { APIRoute } from "astro";
import { site } from "../config/site.config.ts";
import { dentroDe48h, materiasPublicadas } from "../lib/materias.ts";

export const GET: APIRoute = async () => {
  const agora = new Date();
  const itens = (await materiasPublicadas()).filter(
    (item) => !item.data.draft && dentroDe48h(item.data.pubDate, agora),
  );
  const urls = itens
    .map((item) => {
      const loc = new URL(
        `/${item.data.section}/${item.id}`,
        site.url,
      ).toString();
      return `<url><loc>${loc}</loc><news:news><news:publication><news:name>${site.nome}</news:name><news:language>pt</news:language></news:publication><news:publication_date>${item.data.pubDate.toISOString()}</news:publication_date><news:title>${escapeXml(item.data.title)}</news:title></news:news></url>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${urls}</urlset>`;
  return new Response(xml, {
    headers: { "content-type": "application/xml; charset=utf-8" },
  });
};

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
