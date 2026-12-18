#!/usr/bin/env python3
"""Build one selected MODULOS logo asset at a time from the bundled mark + Manrope."""
from __future__ import annotations
import argparse, base64, math
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen

PROJECT_ROOT = Path(__file__).resolve().parents[1]
ROOT = PROJECT_ROOT / "src" if (PROJECT_ROOT / "src").is_dir() else PROJECT_ROOT
BRAND = ROOT / "assets/brand"
FONT = BRAND / "fonts/Manrope-800.ttf"
BLUE_MARK = BRAND / "logos/modulos-symbol-blue.png"
WHITE_MARK = BRAND / "logos/modulos-symbol-white.png"
SCALE = 0.06
TRACK = 145
BASELINE = 122
INK = "#10141D"
WHITE = "#FFFFFF"
LIME = "#D8FF68"


def load_glyphs():
    font = TTFont(FONT)
    cmap = font.getBestCmap()
    glyphs = font.getGlyphSet()
    metrics = font["hmtx"].metrics
    return font, cmap, glyphs, metrics


def word_paths(fill: str, x_offset: float = 0) -> tuple[str, float]:
    _, cmap, glyphs, metrics = load_glyphs()
    x = 0.0
    out = []
    for i, char in enumerate("MODULOS"):
        name = cmap[ord(char)]
        pen = SVGPathPen(glyphs)
        glyphs[name].draw(pen)
        out.append(f'<path fill="{fill}" d="{pen.getCommands()}" transform="translate({x_offset+x*SCALE:.2f},{BASELINE}) scale({SCALE},-{SCALE})"/>')
        x += metrics[name][0]
        if i < 6:
            x += TRACK
    width = x * SCALE
    out.append(f'<rect x="{x_offset+width+13:.2f}" y="{BASELINE-23}" width="15" height="15" rx="2" fill="{LIME}"/>')
    return "\n".join(out), width + 28


def data_uri(path: Path) -> str:
    return "data:image/png;base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def svg_root(width: int, height: int, title: str, content: str) -> str:
    return f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {width} {height}" width="{width}" height="{height}" role="img" aria-labelledby="title desc">
<title id="title">{title}</title><desc id="desc">MODULOS — An Independent Digital Company.</desc>
{content}
</svg>\n'''


def render(name: str) -> Path:
    logos = BRAND / "logos"
    if name == "wordmark":
        path, width = word_paths(INK)
        out = logos / "modulos-wordmark.svg"
        out.write_text(svg_root(math.ceil(width+4), 150, "MODULOS wordmark", f'<g>{path}</g>'), encoding="utf-8")
    elif name == "wordmark-reversed":
        path, width = word_paths(WHITE)
        out = logos / "modulos-wordmark-reversed.svg"
        out.write_text(svg_root(math.ceil(width+4), 150, "MODULOS reversed wordmark", f'<g>{path}</g>'), encoding="utf-8")
    elif name in ("lockup", "lockup-reversed"):
        reversed_mode = name.endswith("reversed")
        mark = WHITE_MARK if reversed_mode else BLUE_MARK
        fill = WHITE if reversed_mode else INK
        path, text_width = word_paths(fill, x_offset=169)
        uri = data_uri(mark)
        content = f'<image x="0" y="9" width="142" height="142" preserveAspectRatio="xMidYMid meet" href="{uri}" xlink:href="{uri}"/>\n<g>{path}</g>'
        out = logos / ("modulos-lockup-reversed.svg" if reversed_mode else "modulos-lockup.svg")
        out.write_text(svg_root(math.ceil(169+text_width+8), 160, "MODULOS brand lockup", content), encoding="utf-8")
    elif name == "symbol-svg":
        uri = data_uri(BLUE_MARK)
        out = logos / "modulos-symbol.svg"
        out.write_text(svg_root(160, 160, "MODULOS M symbol", f'<image width="160" height="160" href="{uri}" xlink:href="{uri}"/>'), encoding="utf-8")
    elif name == "favicon":
        uri = data_uri(WHITE_MARK)
        content = f'<rect width="512" height="512" rx="112" fill="{INK}"/><image x="86" y="86" width="340" height="340" href="{uri}" xlink:href="{uri}"/><rect x="390" y="390" width="60" height="60" rx="9" fill="{LIME}"/>'
        out = logos / "favicon.svg"
        out.write_text(svg_root(512, 512, "MODULOS icon", content), encoding="utf-8")
    else:
        raise ValueError(name)
    return out


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--asset", required=True, choices=["wordmark", "wordmark-reversed", "lockup", "lockup-reversed", "symbol-svg", "favicon"])
    args = parser.parse_args()
    target = render(args.asset)
    print(f"Created {target} ({target.stat().st_size:,} bytes)")
