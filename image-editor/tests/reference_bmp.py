"""Generate asymmetric reference BMPs with the sibling KCCP converter."""

import argparse
import hashlib
import struct
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw


def create_chart(path, width, height):
    image = Image.new("L", (width, height), 124)
    draw = ImageDraw.Draw(image)
    left = width // 8
    right = width - left
    for level in range(17):
        x0 = left + (right - left) * level // 17
        x1 = left + (right - left) * (level + 1) // 17 - 1
        draw.rectangle((x0, height // 3, x1, height * 2 // 3), round(level * 255 / 16))

    size = 56
    draw.rectangle((0, 0, size, size), 0)
    draw.rectangle((width - size, 0, width - 1, size), 255)
    draw.rectangle((0, height - size, size, height - 1), 64)
    draw.rectangle((width - size, height - size, width - 1, height - 1), 160)
    draw.ellipse((width // 5, height // 6, width // 3, height // 3), 38)
    image.save(path)


def inspect_bmp(path, expected_width, expected_height):
    data = path.read_bytes()
    signature, size, _, _, offset = struct.unpack_from("<2sIHHI", data)
    header, width, height, planes, depth, compression = struct.unpack_from("<IiiHHI", data, 14)
    stride = (width * 3 + 3) & ~3
    if (signature, size, header, width, height, planes, depth, compression) != (
        b"BM", len(data), 40, expected_width, expected_height, 1, 24, 0
    ):
        raise ValueError(f"{path.name}: unexpected BMP header")
    if offset + stride * height != len(data):
        raise ValueError(f"{path.name}: inconsistent BMP image size")

    marks = []
    for x, y in ((8, 8), (width - 9, 8), (8, height - 9), (width - 9, height - 9)):
        index = offset + (height - 1 - y) * stride + x * 3
        blue, green, red = data[index:index + 3]
        if red != green or red != blue:
            raise ValueError(f"{path.name}: color marker at ({x}, {y})")
        marks.append(red)
    if marks != [0, 255, 64, 160]:
        raise ValueError(f"{path.name}: wrong corner order or tones: {marks}")
    sha256 = hashlib.sha256(data).hexdigest()
    print(f"{path.name}: {width}x{height}, 24-bit BMP, {len(data)} bytes, SHA-256 {sha256}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("kccp_root", type=Path)
    parser.add_argument("output", type=Path, help="directory for reference PNG and BMP files")
    args = parser.parse_args()

    converter = args.kccp_root.resolve() / "tools" / "sleep_image.py"
    output = args.output.resolve()
    output.mkdir(parents=True, exist_ok=False)

    for name, width, height in (("landscape", 800, 480), ("portrait", 480, 800)):
        source = output / f"{name}.png"
        prefix = output / name
        create_chart(source, width, height)
        subprocess.run(
            [sys.executable, "-I", str(converter), str(source), str(prefix),
             "0.5", str(width), str(height), "--gamma=1"],
            check=True,
        )
        inspect_bmp(prefix.with_suffix(".bmp"), width, height)


if __name__ == "__main__":
    main()
