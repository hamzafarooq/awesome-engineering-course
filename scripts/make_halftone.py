"""Print a photo as black halftone dots on paper, for the hover-pop effect on the home page.

    python scripts/make_halftone.py docs/assets/img/team/hamza-photo.jpg docs/assets/img/team/hamza-halftone.webp --cell 6

The colour original stays the data source for the dots that pop under the cursor
(landing.js, mountHalftone). Needs Pillow.
"""
import argparse
from PIL import Image, ImageDraw, ImageOps

PAPER, INK = (244, 243, 236), (17, 20, 20)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src"); ap.add_argument("out")
    ap.add_argument("--cell", type=int, default=6)
    ap.add_argument("--width", type=int, default=600)
    ap.add_argument("--curve", type=float, default=0.9, help="above 1 prints darks lighter (for dark photos)")
    a = ap.parse_args()
    im = Image.open(a.src).convert("L")
    im = ImageOps.autocontrast(im.resize((a.width, round(im.height * a.width / im.width)), Image.LANCZOS), cutoff=1)
    small = im.resize((im.width // a.cell, im.height // a.cell), Image.BOX)
    scale = 4  # draw big, then shrink, for smooth dots
    out = Image.new("RGB", (im.width * scale, im.height * scale), PAPER)
    d = ImageDraw.Draw(out)
    c = a.cell * scale
    for y in range(small.height):
        for x in range(small.width):
            dark = 1 - small.getpixel((x, y)) / 255
            r = (dark ** a.curve) * c * 0.62
            if r < 0.6: continue
            cx, cy = (x + .5) * c, (y + .5) * c
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=INK)
    out.resize(im.size, Image.LANCZOS).save(a.out, quality=88)
    print(a.out, im.size)

if __name__ == "__main__":
    main()
