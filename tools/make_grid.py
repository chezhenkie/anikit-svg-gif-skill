"""Build the run-4 three-cut grid.

    python tools/make_grid.py [OUT]

Reads the fifteen clips, samples every STEP milliseconds and writes the PNG
frames plus manifest.json into OUT (default grid-out/ at the repo root). Needs
Pillow and a TrueType font.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PERF = os.path.join(ROOT, "token-economy-performance")
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "grid-out")


def load_font(size):
    for name in ("DejaVuSans.ttf", "segoeui.ttf", "arial.ttf", "LiberationSans-Regular.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default(size)

ROWS = [
    ("01 roll down ramp", [
        os.path.join(PERF, "run-4", "01-roll-down-ramp", "roll-down-ramp-physics.gif"),
        os.path.join(PERF, "run-4", "01-roll-down-ramp", "roll-down-ramp-2.gif"),
        os.path.join(PERF, "run-4", "01-roll-down-ramp", "roll-down-ramp-feel.gif"),
    ]),
    ("02 wall to ground", [
        os.path.join(PERF, "run-4", "02-wall-to-ground", "wall-to-ground-physics.gif"),
        os.path.join(PERF, "run-3", "02-wall-to-ground", "wall-to-ground.gif"),
        os.path.join(PERF, "run-4", "02-wall-to-ground", "wall-to-ground-feel.gif"),
    ]),
    ("05 ramp up and down", [
        os.path.join(PERF, "run-4", "05-ramp-up-down", "ramp-up-down-physics.gif"),
        os.path.join(PERF, "run-3", "05-ramp-up-down", "ramp-up-down.gif"),
        os.path.join(PERF, "run-4", "05-ramp-up-down", "ramp-up-down-feel.gif"),
    ]),
    ("06 curve launch", [
        os.path.join(PERF, "run-4", "06-curve-launch", "curve-launch-physics.gif"),
        os.path.join(PERF, "run-3", "06-curve-launch", "curve-launch.gif"),
        os.path.join(PERF, "run-4", "06-curve-launch", "curve-launch-feel.gif"),
    ]),
    ("07 zigzag walls", [
        os.path.join(PERF, "run-4", "07-zigzag-walls", "zigzag-walls-physics.gif"),
        os.path.join(PERF, "run-3", "07-zigzag-walls", "zigzag-walls.gif"),
        os.path.join(PERF, "run-4", "07-zigzag-walls", "zigzag-walls-feel.gif"),
    ]),
]

MARGIN = 24
LEFT = 300
HEADER = 48
GAP = 12
CW, CH = 480, 270
TOTAL_W = MARGIN * 2 + LEFT + 3 * CW + 2 * GAP
TOTAL_H = MARGIN * 2 + HEADER + 5 * CH + 4 * GAP
STEP = 40


def load(path):
    im = Image.open(path)
    frames, delays = [], []
    while True:
        frames.append(im.convert("RGB").copy())
        delays.append(int(im.info.get("duration", STEP)))
        try:
            im.seek(im.tell() + 1)
        except EOFError:
            break
    return frames, delays


def active(frames, delays, t):
    cum = 0
    for frame, delay in zip(frames, delays):
        if t < cum + delay:
            return frame
        cum += delay
    return frames[-1]


clips = []
longest = 0
for label, paths in ROWS:
    row = []
    for path in paths:
        frames, delays = load(path)
        row.append((frames, delays))
        longest = max(longest, sum(delays))
    clips.append(row)

os.makedirs(os.path.join(OUT, "frames"), exist_ok=True)
font = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 28)
small = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 26)

headings = ["pure simulation", "middle", "extra feel"]
frames_out = []
delays_out = []
index = 0
for t in range(0, longest, STEP):
    canvas = Image.new("RGB", (TOTAL_W, TOTAL_H), "#0B0D12")
    draw = ImageDraw.Draw(canvas)
    draw.text((MARGIN, MARGIN + HEADER // 2), "scene", font=small, fill="#8B949E", anchor="lm")
    for col, heading in enumerate(headings):
        x = MARGIN + LEFT + col * (CW + GAP) + CW // 2
        draw.text((x, MARGIN + HEADER // 2), heading, font=font, fill="#E6E6E6", anchor="mm")
    for r, (label, _) in enumerate(ROWS):
        y = MARGIN + HEADER + r * (CH + GAP)
        draw.text((MARGIN, y + CH // 2), label, font=small, fill="#E6E6E6", anchor="lm")
        for c in range(3):
            x = MARGIN + LEFT + c * (CW + GAP)
            frame = active(clips[r][c][0], clips[r][c][1], t).resize((CW, CH), Image.LANCZOS)
            canvas.paste(frame, (x, y))
            draw.rectangle([x, y, x + CW - 1, y + CH - 1], outline="#2A2F3A")
    index += 1
    canvas.save(os.path.join(OUT, "frames", f"frame-{index:04d}.png"), optimize=True)
    frames_out.append(STEP)
    delays_out.append(STEP)

manifest = {
    "version": 1,
    "format": "gif",
    "width": TOTAL_W,
    "height": TOTAL_H,
    "loop": 0,
    "delays": delays_out,
}
with open(os.path.join(OUT, "manifest.json"), "w", encoding="ascii") as handle:
    json.dump(manifest, handle)

print("frames", index, "size", TOTAL_W, TOTAL_H, "longest_ms", longest)
