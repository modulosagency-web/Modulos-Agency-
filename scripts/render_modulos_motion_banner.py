#!/usr/bin/env python3
"""Render a silent, looping MODULOS motion banner and a matching poster frame."""
from __future__ import annotations

import subprocess
import tempfile
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets/brand/video"
WIDTH, HEIGHT, FPS, SECONDS = 1280, 720, 24, 8
FRAMES = FPS * SECONDS
NIGHT = (7, 17, 31)
INK = (16, 20, 29)
COBALT = (0, 71, 179)
ELECTRIC = (43, 109, 246)
LIME = (216, 255, 104)
WHITE = (255, 255, 255)
SLATE = (177, 190, 210)
FONT_DIR = ROOT / "assets/brand/fonts"
FONT_REG = FONT_DIR / "Manrope-600.ttf"
FONT_BOLD = FONT_DIR / "Manrope-800.ttf"


def smoothstep(value: float) -> float:
    value = max(0.0, min(1.0, value))
    return value * value * (3 - 2 * value)


def font(path: Path, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(path), size=size)


def make_background() -> Image.Image:
    x = np.linspace(0, 1, WIDTH, dtype=np.float32)[None, :, None]
    y = np.linspace(0, 1, HEIGHT, dtype=np.float32)[:, None, None]
    a = np.array(NIGHT, dtype=np.float32)[None, None, :]
    b = np.array((12, 32, 58), dtype=np.float32)[None, None, :]
    mix = np.clip(x * 0.6 + y * 0.23, 0, 1)
    pixels = (a * (1 - mix) + b * mix).astype(np.uint8)
    image = Image.fromarray(np.broadcast_to(pixels, (HEIGHT, WIDTH, 3)).copy(), "RGB").convert("RGBA")

    glow = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((710, 90, 1310, 690), fill=(43, 109, 246, 42))
    gd.ellipse((20, 370, 600, 940), fill=(0, 71, 179, 20))
    glow = glow.filter(ImageFilter.GaussianBlur(105))
    image = Image.alpha_composite(image, glow)

    grid = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    draw = ImageDraw.Draw(grid)
    for gx in range(40, WIDTH, 80):
        draw.line((gx, 0, gx, HEIGHT), fill=(183, 205, 238, 15), width=1)
    for gy in range(40, HEIGHT, 80):
        draw.line((0, gy, WIDTH, gy), fill=(183, 205, 238, 11), width=1)
    image = Image.alpha_composite(image, grid)
    return image


BACKGROUND = make_background()


def draw_tracking(draw: ImageDraw.ImageDraw, xy: tuple[int, int], text: str,
                  typeface: ImageFont.FreeTypeFont, fill: tuple[int, ...], spacing: int) -> None:
    x, y = xy
    for character in text:
        draw.text((x, y), character, font=typeface, fill=fill)
        x += draw.textlength(character, font=typeface) + spacing


def frame_at(second: float) -> Image.Image:
    t = max(0.0, min(SECONDS, second))
    # Ease in, hold the assembled identity, then return to the quiet base frame.
    appear = smoothstep(t / 1.0)
    disappear = 1.0 - smoothstep((t - 6.75) / 1.0)
    overall = min(appear, disappear)

    canvas = BACKGROUND.copy()
    overlay = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)

    # Small signal and eyebrow; both remain quiet and legible on the dark field.
    eyebrow_alpha = int(215 * overall)
    draw_tracking(d, (112, 173), "INDEPENDENT / DIGITAL", font(FONT_BOLD, 15),
                  (211, 222, 239, eyebrow_alpha), 3)
    d.rounded_rectangle((112, 215, 125, 228), radius=3,
                        fill=(*LIME, int(255 * overall)))

    # Name resolves after the first modules begin assembling.
    title_alpha = int(255 * smoothstep((t - 0.7) / 1.05) * disappear)
    title_font = font(FONT_BOLD, 88)
    d.text((112, 274), "MODULOS", font=title_font, fill=(*WHITE, title_alpha),
           stroke_width=0)
    d.rounded_rectangle((590, 298, 607, 315), radius=3,
                        fill=(*LIME, title_alpha))
    d.text((116, 390), "An Independent Digital Company.", font=font(FONT_REG, 25),
           fill=(*SLATE, int(230 * overall)))
    draw_tracking(d, (116, 470), "DESIGN   /   DEVELOPMENT   /   CONTENT",
                  font(FONT_BOLD, 12), (151, 174, 204, int(190 * overall)), 2)

    # A restrained orbit marks the module assembly area.
    center = (1000, 362)
    radius = 220
    d.ellipse((center[0] - radius, center[1] - radius,
               center[0] + radius, center[1] + radius),
              outline=(170, 196, 230, int(30 * overall)), width=1)
    d.ellipse((center[0] - 175, center[1] - 175,
               center[0] + 175, center[1] + 175),
              outline=(170, 196, 230, int(18 * overall)), width=1)

    tile, gap = 82, 15
    origin_x, origin_y = 850, 213
    final_cells = []
    for row in range(3):
        for col in range(3):
            x = origin_x + col * (tile + gap)
            y = origin_y + row * (tile + gap)
            final_cells.append((row, col, x, y))

    for index, (row, col, x, y) in enumerate(final_cells):
        stagger = index * 0.075
        local_assembly = smoothstep((t - 0.35 - stagger) / 1.85)
        dx = (1 if (row + col) % 2 else -1) * (195 - row * 20)
        dy = (-1 if row < 1 else 1) * (132 + col * 16)
        px = x + dx * (1 - local_assembly)
        py = y + dy * (1 - local_assembly)
        alpha = int(245 * overall * smoothstep((t - 0.3 - stagger) / 0.42))
        box = (round(px), round(py), round(px + tile), round(py + tile))

        # Three square states: outline, cobalt module, and the small lime signal tile.
        if row == 0 and col == 2:
            fill = (*LIME, int(alpha * 0.96))
            outline = (*LIME, alpha)
        elif (row, col) in {(1, 0), (2, 1)}:
            fill = (0, 71, 179, int(alpha * 0.68))
            outline = (104, 158, 241, alpha)
        else:
            fill = (21, 42, 67, int(alpha * 0.72))
            outline = (138, 169, 207, int(alpha * 0.8))
        d.rounded_rectangle(box, radius=12, fill=fill, outline=outline, width=2)
        inner = (round(px + 14), round(py + 14), round(px + 24), round(py + 24))
        if (row, col) == (0, 2):
            d.rounded_rectangle(inner, radius=3, fill=(7, 17, 31, int(alpha * 0.45)))
        elif (row + col) % 2 == 0:
            d.rounded_rectangle(inner, radius=3, fill=(216, 229, 246, int(alpha * 0.45)))

    # One lime signal travels once into the assembled grid; there is no pulsing loop.
    travel = smoothstep((t - 1.55) / 1.45)
    signal_alpha = int(255 * overall * (1 - smoothstep((t - 3.1) / 0.28)))
    sx = 755 + travel * 210
    sy = 545 - travel * 293
    d.rounded_rectangle((round(sx), round(sy), round(sx + 18), round(sy + 18)),
                        radius=4, fill=(*LIME, signal_alpha))
    d.line((755, 554, round(sx + 8), round(sy + 8)),
           fill=(216, 255, 104, int(70 * overall * (1 - travel * 0.5))), width=2)

    canvas = Image.alpha_composite(canvas, overlay)
    return canvas.convert("RGB")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    poster = frame_at(4.3)
    poster.save(OUT / "modulos-motion-banner-poster.jpg", quality=90, optimize=True)

    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    with tempfile.TemporaryDirectory(prefix="modulos-motion-banner-") as temp:
        temp_path = Path(temp)
        for number in range(FRAMES):
            image = frame_at(number / FPS)
            image.save(temp_path / f"frame-{number:04d}.png", optimize=False)
        output = OUT / "modulos-motion-banner.mp4"
        command = [
            ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
            "-framerate", str(FPS), "-i", str(temp_path / "frame-%04d.png"),
            "-frames:v", str(FRAMES), "-an", "-c:v", "libx264", "-preset", "medium",
            "-crf", "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            str(output)
        ]
        subprocess.run(command, check=True)
    print(f"Rendered {OUT / 'modulos-motion-banner.mp4'} ({FRAMES} frames, {SECONDS}s, silent loop)")
    print(f"Poster: {OUT / 'modulos-motion-banner-poster.jpg'}")


if __name__ == "__main__":
    main()
