"""Print the block structure and timing of GIF files.

    python tools/gifinfo.py FILE [FILE ...] [--frames]

Reports the canvas, the loop count, the frame rectangles and the delays in
milliseconds. --frames lists every frame; the default prints the first three,
the last one and a delay summary. Standard library only.
"""
import argparse
import struct
import sys


def sub_blocks(data, pos):
    """Return the offset after a sub-block chain that ends in a zero byte."""
    while True:
        if pos >= len(data):
            raise ValueError("truncated sub-block chain")
        size = data[pos]
        pos += 1
        if size == 0:
            return pos
        pos += size
        if pos > len(data):
            raise ValueError("truncated sub-block")


def parse(data):
    if len(data) < 13 or data[:6] not in (b"GIF87a", b"GIF89a"):
        raise ValueError("not a GIF87a or GIF89a file")
    width, height, packed, background, _ = struct.unpack("<HHBBB", data[6:13])
    pos = 13
    gct = 0
    if packed & 0x80:
        gct = 2 ** ((packed & 7) + 1)
        pos += 3 * gct
    frames = []
    loop = None
    control = None
    while pos < len(data):
        block = data[pos]
        if block == 0x3B:
            break
        if block == 0x21:
            if pos + 1 >= len(data):
                raise ValueError("truncated extension at offset %d" % pos)
            label = data[pos + 1]
            pos += 2
            if label == 0xF9:
                if pos >= len(data) or data[pos] != 4:
                    raise ValueError("bad graphic control extension at offset %d" % (pos - 2))
                flags = data[pos + 1]
                delay = struct.unpack("<H", data[pos + 2:pos + 4])[0]
                control = {
                    "delay_ms": delay * 10,
                    "disposal": (flags >> 2) & 7,
                    "transparent": bool(flags & 1),
                    "transparent_index": data[pos + 4],
                }
                pos += 6
            elif label == 0xFF:
                if pos >= len(data):
                    raise ValueError("truncated application extension at offset %d" % (pos - 2))
                size = data[pos]
                name = data[pos + 1:pos + 1 + size]
                pos += 1 + size
                start = pos
                pos = sub_blocks(data, pos)
                if name.startswith((b"NETSCAPE2.0", b"ANIMEXTS1.0")):
                    body = data[start:start + 4]
                    if len(body) == 4 and body[0] == 3 and body[1] == 1:
                        loop = body[2] | (body[3] << 8)
            else:
                pos = sub_blocks(data, pos)
        elif block == 0x2C:
            if pos + 10 > len(data):
                raise ValueError("truncated image descriptor at offset %d" % pos)
            x, y, fw, fh, ipacked = struct.unpack("<HHHHB", data[pos + 1:pos + 10])
            pos += 10
            if ipacked & 0x80:
                pos += 3 * 2 ** ((ipacked & 7) + 1)
            pos += 1
            pos = sub_blocks(data, pos)
            frame = dict(control or {"delay_ms": 0, "disposal": 0, "transparent": False, "transparent_index": 0})
            frame.update({"x": x, "y": y, "width": fw, "height": fh})
            frames.append(frame)
            control = None
        else:
            raise ValueError("unknown block 0x%02x at offset %d" % (block, pos))
    else:
        raise ValueError("no trailer")
    return {
        "version": data[:6].decode("ascii"),
        "width": width,
        "height": height,
        "background": background,
        "gct": gct,
        "loop": loop,
        "frames": frames,
    }


def delay_summary(frames):
    counts = {}
    for frame in frames:
        delay = frame["delay_ms"]
        counts[delay] = counts.get(delay, 0) + 1
    total = sum(frame["delay_ms"] for frame in frames)
    parts = ["%d ms x %d" % (delay, counts[delay]) for delay in sorted(counts)]
    if len(parts) > 8:
        parts = parts[:8] + ["%d other values" % (len(counts) - 8)]
    return ", ".join(parts), total


def report(path, show_frames):
    with open(path, "rb") as handle:
        info = parse(handle.read())
    frames = info["frames"]
    print("file", path)
    print("version", info["version"])
    print("canvas", "%dx%d" % (info["width"], info["height"]),
          "background", info["background"], "colors", info["gct"])
    if info["loop"] is None:
        loop = "once"
    elif info["loop"] == 0:
        loop = "forever"
    else:
        loop = str(info["loop"])
    print("loop", loop)
    print("frames", len(frames))
    if not frames:
        return
    summary, total = delay_summary(frames)
    print("delays", summary, "total", "%d ms" % total)
    if show_frames or len(frames) <= 4:
        selected = list(enumerate(frames, 1))
    else:
        selected = list(enumerate(frames[:3], 1)) + [(len(frames), frames[-1])]
    for number, frame in selected:
        line = "frame %d %dx%d at %d,%d delay %d ms disposal %d" % (
            number, frame["width"], frame["height"], frame["x"], frame["y"],
            frame["delay_ms"], frame["disposal"])
        if frame["transparent"]:
            line += " transparent %d" % frame["transparent_index"]
        print(line)


def main(argv=None):
    parser = argparse.ArgumentParser(description="Print the structure and timing of GIF files.")
    parser.add_argument("paths", nargs="+", metavar="FILE")
    parser.add_argument("--frames", action="store_true", help="list every frame")
    args = parser.parse_args(argv)
    failed = False
    for index, path in enumerate(args.paths):
        if index:
            print()
        try:
            report(path, args.frames)
        except (OSError, ValueError) as error:
            print("error %s: %s" % (path, error), file=sys.stderr)
            failed = True
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
