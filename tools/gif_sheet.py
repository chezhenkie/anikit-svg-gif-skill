"""Write a contact sheet from an animated GIF.

    python tools/gif_sheet.py CLIP OUT.png [--from N] [--to N] [--count N] [--cols N] [--scale S]

Prints the frame count, the total delay and the first and last delays, then
writes a grid of frames with the frame number and its delay in the corner.
Without --from and --to, --count frames are picked evenly across the clip;
with them, the 1-based range is used. Needs Pillow.
"""
import argparse

from PIL import Image, ImageDraw


def load(path):
    image = Image.open(path)
    frames, delays = [], []
    while True:
        frames.append(image.convert("RGB").copy())
        delays.append(int(image.info.get("duration", 0)))
        try:
            image.seek(image.tell() + 1)
        except EOFError:
            break
    return frames, delays


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("clip")
    parser.add_argument("out")
    parser.add_argument("--from", dest="start", type=int, default=None)
    parser.add_argument("--to", dest="end", type=int, default=None)
    parser.add_argument("--count", type=int, default=12)
    parser.add_argument("--cols", type=int, default=3)
    parser.add_argument("--scale", type=float, default=0.6)
    args = parser.parse_args()

    frames, delays = load(args.clip)
    print(args.clip, len(frames), "frames", sum(delays), "ms", delays[:5], "...", delays[-5:])

    if args.start is not None or args.end is not None:
        first = max((args.start or 1) - 1, 0)
        last = min(args.end if args.end is not None else len(frames), len(frames))
        pick = list(range(first, last))
    elif len(frames) <= args.count:
        pick = list(range(len(frames)))
    else:
        pick = [round(i * (len(frames) - 1) / (args.count - 1)) for i in range(args.count)]

    cols = args.cols
    width = max(1, int(frames[0].width * args.scale))
    height = max(1, int(frames[0].height * args.scale))
    gap = 8
    rows = (len(pick) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * width + (cols + 1) * gap, rows * height + (rows + 1) * gap), (30, 30, 30))
    draw = ImageDraw.Draw(sheet)
    for index, frame_index in enumerate(pick):
        thumb = frames[frame_index].resize((width, height), Image.LANCZOS)
        x = gap + (index % cols) * (width + gap)
        y = gap + (index // cols) * (height + gap)
        sheet.paste(thumb, (x, y))
        draw.text((x + 4, y + 4), f"{frame_index + 1} {delays[frame_index]}ms", fill=(255, 255, 255))
    sheet.save(args.out)
    print(args.out, len(pick), "frames")


if __name__ == "__main__":
    main()
