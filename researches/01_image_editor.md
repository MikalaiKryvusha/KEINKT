# KEINKT Image Editor — research

**Created** 2026-12-05 · **Parent** [GOAL.md](../GOAL.md) · **Status** Complete

## User case

The owner asked for an epic for «кропера и подготовки картинок под читалку». The first target is a
set of sleep screens for the family Xteink X4 Pro with KCCP-mama. The local `FIXED_RAW` collection
contains 98 PNGs, including 73 landscape and 25 portrait images. The files total 276.5 MiB.
Widths and heights vary. The corpus includes individual and group portraits, flowers, and scenery.
Keep local inspection and device comparisons separate from repository fixtures. Use synthetic
or otherwise publishable test images for automated and KUIPS work.

## Existing firmware and tools

- KCCP's `SleepActivity.cpp`, inspected in the local firmware checkout at `fc97043d`, uses the reading orientation. At matching size the image maps
  1:1, at 800×480 landscape or 480×800 portrait. Single-image mode reads `/sleep.bmp`. In-order
  and random modes read the sleep folders. Confirm the behavior on the particular KCCP-mama build
  and record its version during phase 1. [KCCP repository](https://github.com/MikalaiKryvusha/Krinik-Custom-CrossPoint)
- KCCP's `tools/sleep_image.py` exports uncompressed 24-bit BMPs with RGB channels representing
  the chosen gray tone. The firmware applies its picture panel curve and dithering. A curve used
  for preview must stay out of an export whose firmware already applies that curve. The KCCP
  script also has a four-gray simulator and historic tone recipes for comparison.
  [Sleep image conversion script](https://github.com/MikalaiKryvusha/Krinik-Custom-CrossPoint/blob/main/tools/sleep_image.py)
- The KEINKT Calibrator already exports the picture curve as a 256-value text file. Its static
  HTML and test entry point show how to ship and verify a local browser tool.
  [Calibrator source](../calibrator/index.html) · [Core tests](../calibrator/test.mjs)

## Browser and file contracts

- Canvas `drawImage()` has separate source and destination rectangles. Store the crop in source
  coordinates, clamp it to the decoded image and render the same crop to the preview and export
  canvases. Use an asymmetric test image to catch vertical flips and orientation errors.
  [MDN drawImage](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/drawImage)
- `createImageBitmap()` accepts a file and defines image orientation handling. Normalize EXIF
  orientation exactly once and test rotated JPEG fixtures alongside the PNGs.
  [MDN createImageBitmap](https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap)
- Windows BMP stores rows on four-byte boundaries and supports a bottom-up DIB. The reference
  export should check header fields, pixel order, row stride and size with an independent decoder.
  Browser-native Canvas export has a standard PNG path, so BMP requires explicit encoding.
  [Microsoft bitmap storage](https://learn.microsoft.com/en-us/windows/win32/gdi/bitmap-storage) ·
  [MDN canvas toBlob](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob)

## Implications and open choices

Start with one image at a time so a person can position faces and details inside the frame.
Design the crop and preview with long, wide and tall fixtures. Use a neutral export with one
firmware correction pass as the proposed first profile. Establish the KCCP-mama reference before
claiming preview parity. The preferred default orientation and appearance of family photos
belong to device acceptance. Evaluate shared settings and batch export after single-image acceptance.
