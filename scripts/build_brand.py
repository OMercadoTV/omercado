"""Gera o logo e o avatar de O Mercado TV como SVG a partir da Montserrat Black.

As formas das letras saem da fonte (peso 900). A caixa de TV é um paralelogramo
branco com cantos levemente arredondados; o texto TV permanece em pé.
Não altera a paleta: branco #FFFFFF sobre transparente (o fundo preto é da página).
"""

from __future__ import annotations

from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
FONT_BLACK = ROOT / "node_modules/@fontsource/montserrat/files/montserrat-latin-900-normal.woff2"
FONT_MEDIUM = ROOT / "node_modules/@fontsource/montserrat/files/montserrat-latin-600-normal.woff2"
OUT = ROOT / "public"

WHITE = "#FFFFFF"
BLACK = "#000000"


def load(path: Path) -> TTFont:
    return TTFont(str(path))


def text_glyphs(font: TTFont, text: str, size: float, tracking: float) -> tuple[list[tuple[str, float]], float]:
    cmap = font.getBestCmap()
    glyphset = font.getGlyphSet()
    scale = size / font["head"].unitsPerEm
    cursor = 0.0
    glyphs: list[tuple[str, float]] = []
    for char in text:
        glyph_name = cmap.get(ord(char))
        if glyph_name is None:
            cursor += size * 0.33
            continue
        glyph = glyphset[glyph_name]
        pen = SVGPathPen(glyphset)
        glyph.draw(pen)
        commands = pen.getCommands()
        if commands:
            glyphs.append((commands, cursor))
        cursor += glyph.width * scale + tracking
    if text:
        cursor -= tracking
    return glyphs, cursor


def path_group(glyphs: list[tuple[str, float]], x: float, baseline: float, scale: float, fill: str) -> str:
    parts: list[str] = []
    for commands, cursor in glyphs:
        parts.append(
            f'<g transform="translate({x + cursor:.2f} {baseline:.2f}) scale({scale:.6f} {-scale:.6f})">'
            f'<path d="{commands}" fill="{fill}"/></g>'
        )
    return "".join(parts)


def cap_height(font: TTFont, size: float) -> float:
    return font["OS/2"].sCapHeight * size / font["head"].unitsPerEm


def logo_horizontal(font: TTFont) -> str:
    size = 120.0
    tracking = -1.2
    scale = size / font["head"].unitsPerEm
    cap = cap_height(font, size)
    pad_y = 6.0
    baseline = pad_y + cap
    glyphs, width = text_glyphs(font, "O MERCADO", size, tracking)

    tv_size = 78.0
    tv_scale = tv_size / font["head"].unitsPerEm
    tv_cap = cap_height(font, tv_size)
    tv_glyphs, tv_width = text_glyphs(font, "TV", tv_size, -1.0)
    box_pad_x = 16.0
    box_pad_y = 11.0
    box_w = tv_width + box_pad_x * 2
    box_h = tv_cap + box_pad_y * 2
    gap = 18.0
    box_x = width + gap
    box_y = pad_y + (cap - box_h) / 2
    # Centro visual do paralelogramo (skewX desloca x conforme y cresce para baixo).
    skew = -14.0
    import math

    tan = math.tan(math.radians(skew))
    center_x = box_x + box_w / 2 + (box_h / 2) * tan
    center_y = box_y + box_h / 2
    tv_x = center_x - tv_width / 2
    tv_baseline = center_y + tv_cap / 2 - tv_size * 0.01

    total_w = box_x + box_w + 10
    total_h = max(baseline + 18, box_y + box_h + 8)

    word = path_group(glyphs, 0, baseline, scale, WHITE)
    tv = path_group(tv_glyphs, tv_x, tv_baseline, tv_scale, BLACK)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {total_w:.2f} {total_h:.2f}" role="img" aria-labelledby="logoTitle">
<title id="logoTitle">O Mercado TV</title>
{word}
<g transform="translate({box_x:.2f} {box_y:.2f}) skewX({skew})">
<rect width="{box_w:.2f}" height="{box_h:.2f}" rx="5" fill="{WHITE}"/>
</g>
{tv}
</svg>
'''


def logo_slogan(font: TTFont, medium: TTFont) -> str:
    base = logo_horizontal(font)
    # Reusa o viewBox do logo e acrescenta o slogan abaixo.
    start = base.index("viewBox=")
    box = base[start:].split('"', 2)[1]
    _, _, w, h = (float(n) for n in box.split())
    slogan = "O BRASIL EM PAUTA. O MERCADO EM FOCO."
    size = 15.5
    tracking = 2.35
    scale = size / medium["head"].unitsPerEm
    glyphs, width = text_glyphs(medium, slogan, size, tracking)
    baseline = h + 28
    x = max(0, (w - width) / 2)
    group = path_group(glyphs, x, baseline, scale, WHITE)
    total_h = baseline + 8
    svg = base.replace(f'viewBox="0 0 {w:.2f} {h:.2f}"', f'viewBox="0 0 {w:.2f} {total_h:.2f}"', 1)
    return svg.replace("</svg>", group + "</svg>")


def inner_svg(svg: str) -> tuple[str, str]:
    view_box = svg.split('viewBox="', 1)[1].split('"', 1)[0]
    inner = svg.split(">", 1)[1].rsplit("</svg>", 1)[0]
    return view_box, inner


def nest(svg: str, x: float, y: float, width: float, height: float) -> str:
    view_box, inner = inner_svg(svg)
    return (
        f'<svg x="{x:.0f}" y="{y:.0f}" width="{width:.0f}" height="{height:.0f}" '
        f'viewBox="{view_box}">{inner}</svg>'
    )


def mark(font: TTFont) -> str:
    size = 512.0
    cx = 256.0
    om_size = 128.0
    om_scale = om_size / font["head"].unitsPerEm
    om_cap = cap_height(font, om_size)
    om_glyphs, om_width = text_glyphs(font, "OM", om_size, -1.5)
    om_top = 132.0
    om_baseline = om_top + om_cap
    om_x = cx - om_width / 2

    tv_size = 78.0
    tv_scale = tv_size / font["head"].unitsPerEm
    tv_cap = cap_height(font, tv_size)
    tv_glyphs, tv_width = text_glyphs(font, "TV", tv_size, -0.8)
    box_pad_x = 16.0
    box_pad_y = 10.0
    box_w = tv_width + box_pad_x * 2
    box_h = tv_cap + box_pad_y * 2
    import math

    skew = -14.0
    tan = math.tan(math.radians(skew))
    box_y = 292.0
    box_x = cx - (box_w / 2 + (box_h / 2) * tan)
    center_x = box_x + box_w / 2 + (box_h / 2) * tan
    center_y = box_y + box_h / 2
    tv_x = center_x - tv_width / 2
    tv_baseline = center_y + tv_cap / 2

    om = path_group(om_glyphs, om_x, om_baseline, om_scale, WHITE)
    tv = path_group(tv_glyphs, tv_x, tv_baseline, tv_scale, BLACK)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size:.0f} {size:.0f}" role="img" aria-label="OM TV">
<circle cx="256" cy="256" r="228" fill="{BLACK}" stroke="{WHITE}" stroke-width="16"/>
{om}
<g transform="translate({box_x:.2f} {box_y:.2f}) skewX({skew})">
<rect width="{box_w:.2f}" height="{box_h:.2f}" rx="6" fill="{WHITE}"/>
</g>
{tv}
</svg>
'''


def banner(slogan_svg: str) -> str:
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" role="img" aria-label="O Mercado TV">
<rect width="1280" height="720" fill="{BLACK}"/>
{nest(slogan_svg, 140, 250, 1000, 230)}
</svg>
'''


def main() -> None:
    black = load(FONT_BLACK)
    medium = load(FONT_MEDIUM)
    horizontal = logo_horizontal(black)
    slogan = logo_slogan(black, medium)
    (OUT / "logos/logo-horizontal.svg").write_text(horizontal, encoding="utf-8")
    (OUT / "logos/logo-slogan.svg").write_text(slogan, encoding="utf-8")
    (OUT / "logos/logo-compacto.svg").write_text(horizontal, encoding="utf-8")
    avatar = mark(black)
    (OUT / "logos/avatar-om-tv.svg").write_text(avatar, encoding="utf-8")
    (OUT / "favicon.svg").write_text(avatar, encoding="utf-8")
    (OUT / "banners/canal.svg").write_text(banner(slogan), encoding="utf-8")
    print("svg ok", (OUT / "logos/logo-horizontal.svg").stat().st_size)


if __name__ == "__main__":
    main()
