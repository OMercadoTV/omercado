import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Resvg } from "@resvg/resvg-js";

const root = resolve(import.meta.dirname, "..");

function png(svgPath: string, outPath: string, width: number): void {
  const svg = readFileSync(resolve(root, svgPath), "utf8");
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    background: "rgba(0,0,0,0)",
  });
  writeFileSync(resolve(root, outPath), resvg.render().asPng());
}

function viewBoxOf(svg: string): { w: number; h: number } {
  const match = svg.match(/viewBox="0 0 ([0-9.]+) ([0-9.]+)"/);
  if (!match) throw new Error("viewBox ausente");
  return { w: Number(match[1]), h: Number(match[2]) };
}

function pngCentered(
  svgPath: string,
  outPath: string,
  width: number,
  height: number,
): void {
  const svg = readFileSync(resolve(root, svgPath), "utf8");
  const box = viewBoxOf(svg);
  const inner = svg.replace(/^[\s\S]*?>/, "").replace("</svg>", "");
  const scale = Math.min((width * 0.86) / box.w, (height * 0.62) / box.h);
  const drawW = box.w * scale;
  const drawH = box.h * scale;
  const x = (width - drawW) / 2;
  const y = (height - drawH) / 2;
  const wrapped = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<rect width="100%" height="100%" fill="#000000"/>
<svg x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${drawW.toFixed(1)}" height="${drawH.toFixed(1)}" viewBox="0 0 ${box.w} ${box.h}">${inner}</svg>
</svg>`;
  const resvg = new Resvg(wrapped, { fitTo: { mode: "width", value: width } });
  writeFileSync(resolve(root, outPath), resvg.render().asPng());
}

png("public/logos/avatar-om-tv.svg", "public/icons/icon-512.png", 512);
png("public/logos/avatar-om-tv.svg", "public/icons/icon-192.png", 192);
png("public/logos/avatar-om-tv.svg", "public/icons/apple-touch-icon.png", 180);
png("public/logos/avatar-om-tv.svg", "public/icons/icon-32.png", 32);
png("public/logos/avatar-om-tv.svg", "public/icons/favicon-32.png", 32);
png("public/logos/avatar-om-tv.svg", "public/icons/favicon-16.png", 16);
png(
  "public/logos/logo-horizontal.svg",
  "public/logos/logo-horizontal.png",
  1200,
);

const mark = readFileSync(
  resolve(root, "public/logos/avatar-om-tv.svg"),
  "utf8",
);
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#000000"/>
<g transform="translate(64 64) scale(0.75)">${mark.replace(/^[\s\S]*?>/, "").replace("</svg>", "")}</g>
</svg>`;
writeFileSync(resolve(root, "public/icons/icon-maskable.svg"), maskable);
const maskPng = new Resvg(maskable, { fitTo: { mode: "width", value: 512 } });
writeFileSync(
  resolve(root, "public/icons/icon-maskable-512.png"),
  maskPng.render().asPng(),
);

pngCentered("public/logos/logo-slogan.svg", "public/images/og.png", 1200, 630);
png("public/banners/canal.svg", "public/banners/canal.png", 1280);
console.log("png ok");
