"""Generate the course illustrations in the FDEBench house style.

Fine ink drawings with loose watercolour, a man and a woman in every scene,
Traversaal coral (#FF6A4D) as the focal colour and FDEBench teal (#1D7581) as
secondary, on a transparent background.

    python scripts/make_art.py home-hero ch01-hero
    python scripts/make_art.py --list

Reads OPENAI_API_KEY from the environment or from .env in the repo root.
Writes docs/assets/img/art/<name>.webp
"""

from __future__ import annotations

import argparse
import base64
import io
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

from PIL import Image

try:  # use the operating system's certificate store (needed behind corporate TLS proxies)
    import truststore
    truststore.inject_into_ssl()
except ImportError:
    pass

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "assets" / "img" / "art"
MODELS = ["gpt-image-2", "gpt-image-1.5"]  # first one that works wins

STYLE = (
    "Hand-drawn illustration in fine black ink linework with loose, soft watercolour washes, "
    "like a sketchbook drawing. Warm, friendly, modern. Plenty of white space, no background scene, "
    "transparent background, no text, no letters, no logos. Exactly one man and one woman working together, "
    "both adults, natural proportions, relaxed expressions. Colour palette: mostly muted sage, warm sand and "
    "soft grey, with coral (#FF6A4D) as the single focal colour and deep teal (#1D7581) as a secondary accent."
)

# Editorial tiles (Hamza, 2026-11-29: "pick up on Anthropic design for imagery"). Inspired by that look:
# loose hand-drawn ink, flat warm fills, one conceptual object on a plain tile. No people's faces, no text.
STYLE_EDITORIAL = (
    "Editorial conceptual illustration. Loose, slightly wobbly hand-drawn black ink outlines, like a confident "
    "brush pen sketch, with flat matte colour fills and no gradients, no shading, no 3D. One simple central "
    "concept made of everyday objects and abstract shapes, generous empty space around it. Plain solid warm "
    "ivory background (#F0EEE6) filling the whole square, no border. Palette: terracotta clay (#D97757) as the "
    "main fill, oat (#E3DACC), soft olive (#788C5D), pale sky (#C9D8E6), black ink. Hands may appear, but no "
    "faces, no full people, no text, no letters, no numbers, no logos, no screens with UI."
)

TILES = {
    "who-engineer": (
        "A hand fitting a small rounded clay-coloured block into a slot of a simple wireframe box made of ink lines, "
        "with a few loose code-bracket shapes floating nearby as abstract marks (not letters)."
    ),
    "who-pm": (
        "A hand placing a clay-coloured flag on top of a stack of three oat-coloured cards, with a dotted ink path "
        "curving from the bottom of the frame up to the flag."
    ),
    "who-switcher": (
        "A simple ink ladder leaning against a large clay-coloured circle, with a small olive leaf sprouting from the "
        "top rung; one hand reaches for the next rung from the lower edge of the frame."
    ),
    "outcome-loop": (
        "Three simple objects arranged in a circle connected by a loose hand-drawn ink loop arrow: a clay-coloured "
        "speech-bubble shape, a small olive wrench, and an oat notebook; a pale sky circle sits behind them."
    ),
}

SCENES = {
    "home-hero": (
        "A man and a woman at a wooden table building an AI support agent together. A laptop shows simple chat "
        "bubbles. On the table, index cards are laid out in a loop with arrows between them, and a small friendly "
        "robot figurine stands next to the laptop. The woman points at one card; the man types. Coffee mugs."
    ),
    "ch00-hero": (
        "A man and a woman at a whiteboard, learning together. On the whiteboard, a simple hand-drawn sketch: a row of "
        "word cards flowing into a box, and one new card coming out of the box with a small question mark above it. "
        "The woman draws the arrow; the man holds a coffee and points at the new card. A laptop on a side table."
    ),
    "ch01-hero": (
        "A man and a woman fitting a small friendly robot into a workbench rig: the robot sits in the middle, and "
        "around it are a clipboard of instructions, a toolbox with labelled drawers, a notebook, and a small gate "
        "with a latch. The woman adjusts the toolbox; the man holds the clipboard. The rig is what makes the robot useful."
    ),
}


def load_key() -> str:
    key = os.environ.get("OPENAI_API_KEY")
    env = ROOT / ".env"
    if not key and env.exists():
        for line in env.read_text().splitlines():
            name, _, value = line.partition("=")
            if name.strip() == "OPENAI_API_KEY":
                key = value.strip().strip('"').strip("'")
    if not key:
        sys.exit("OPENAI_API_KEY not found in the environment or .env")
    return key


def generate(prompt: str, key: str, size: str = "1536x1024", background: str = "transparent") -> tuple[bytes, str]:
    last_error = ""
    for model in MODELS:
        body = {"model": model, "prompt": prompt, "size": size, "background": background,
                "output_format": "png", "quality": "high", "n": 1}
        req = urllib.request.Request(
            "https://api.openai.com/v1/images/generations",
            data=json.dumps(body).encode(),
            headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
        )
        try:
            with urllib.request.urlopen(req, timeout=300) as resp:
                data = json.load(resp)
            return base64.b64decode(data["data"][0]["b64_json"]), model
        except urllib.error.HTTPError as exc:
            last_error = f"{model}: HTTP {exc.code} {exc.read()[:300]!r}"
    sys.exit(f"Image generation failed. {last_error}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("names", nargs="*")
    parser.add_argument("--list", action="store_true")
    args = parser.parse_args()
    if args.list or not args.names:
        print("\n".join([*SCENES, *TILES]))
        return
    key = load_key()
    OUT.mkdir(parents=True, exist_ok=True)
    for name in args.names:
        if name in TILES:
            png, model = generate(f"{TILES[name]} {STYLE_EDITORIAL}", key, size="1024x1024", background="opaque")
        else:
            png, model = generate(f"{SCENES[name]} {STYLE}", key)
        img = Image.open(io.BytesIO(png))
        img.save(OUT / f"{name}.webp", "WEBP", quality=88, method=6)
        print(f"{name}: {model} -> {OUT / f'{name}.webp'} ({(OUT / f'{name}.webp').stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
