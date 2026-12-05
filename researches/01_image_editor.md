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

The owner's gallery keeps each image's crop and tone recipe and has one action to write the collection.
Analyze the retained crop to detect compressed contrast, deep shadows, bright clipping and strong
channel imbalance before choosing an image-specific recipe. Validate recommendations on actual
family photos, a scene with bright sky and a deep-shadow reference. Use the target renderer for the
physical e-ink comparison.

## KCCP references for the gallery

- **Measure the panel.** KEINKT rectifies photos of the card, normalizes against black and white
  reference planes and measures 33 tones. It estimates the inverse response as a 256-entry curve.
  Multiple card photos can contribute to one estimate. [Calibrator core](../calibrator/index.html)
- **Prepare the source image.** KCCP's recorded «A + тени +» recipe uses gamma 1.3, highlight roll-off
  above 0.78 with strength 1.0, dehaze 0.8 and shadow lift 0.5. The recipe is a candidate for
  suitable scenes. Test it against gentler options on family portraits. In KCCP-mama the firmware
  owns the panel correction and dithering. [KCCP reference code](https://github.com/MikalaiKryvusha/Krinik-Custom-CrossPoint/blob/main/tools/sleep_image.py)
- **Compare photos of the physical screen.** The 2026-11-07 Ayleid ruins comparison rectified all four
  display photographs and applied a common per-channel affine transform based on shared white and black
  references. This procedure compares the device output. The gallery's recommendation operates on an
  individual input crop. [KCCP comparison notes](https://github.com/MikalaiKryvusha/Krinik-Custom-CrossPoint/blob/main/researches/2026-11-07_calibration_photo_comparison.md)
- **Write the output folder.** Check folder-picker support in the intended desktop browser and test
  cancellation and write failures. The browser requests user authorization for a selected directory.
  [MDN directory picker](https://developer.mozilla.org/en-US/docs/Web/API/Window/showDirectoryPicker)

## Implementation boundaries

- The local KCCP source reads the BMP header before selecting the sleep orientation. A firmware build
  with **By Image** uses the BMP dimensions to choose portrait or landscape. A fixed orientation
  follows the device setting. Verify both on the mama simulator and record the actual reader build
  before relying on mixed-orientation batches. The 24-bit path passes continuous tones to the firmware
  converter, which applies the loaded picture curve and produces the dithered screen cache.
- Offline Chromium 159 exposed `showDirectoryPicker()` on the local HTML file in a secure context.
  That probe covered API presence. A separate browser smoke test must select a temporary output folder
  through a user action, write via `createWritable()`, close the writable stream and independently
  reopen the saved BMP. Establish support for the release's actual entry points before documenting it.
  [MDN directory picker](https://developer.mozilla.org/en-US/docs/Web/API/Window/showDirectoryPicker) ·
  [MDN writable file streams](https://developer.mozilla.org/en-US/docs/Web/API/FileSystemFileHandle/createWritable)
- Gallery state stores a crop center, angle, scale and orientation per original. Preview and export
  use the same crop and creative tone settings. The optional e-ink simulation belongs to the preview
  path. Decode and encode a bounded number of images at a time for the 98-photo collection.

## Fine-angle straightening

Apple Photos places straightening in Crop and displays the adjusted angle beside the slider.
Lightroom uses a straightening slider and offers a grid for reference. Snapseed documents a
fine rotation range from −10° to +10°. The KEINKT mockup uses that range with a centered scale,
keeps the e-reader aspect ratio fixed, and constrains the crop to the rotated source.
[Apple Photos](https://support.apple.com/en-ca/guide/iphone/iph0f3ebb1dd/ios) ·
[Lightroom](https://helpx.adobe.com/lightroom/desktop/edit-photos/crop-rotate-geometry.html) ·
[Snapseed](https://support.google.com/snapseed/answer/3111713?hl=en)

## Adaptive KCCP Krinik

The owner asked to open tone correction after applying the crop («после того, как выполнено кадрирование - нужно открывать выбор тонокореции.»)
and named the filter «KCCP Krinik». It follows the original Oblivion sleep-screen recipe's sequence of levels,
local contrast, gamma, highlight roll-off and shadow lift. Fixed strengths from the historic
`--recipe5` serve as a reference. The filter derives fresh settings from the retained crop's
luminance percentiles and applies the existing near-neutral color balance when a cast is detected.
The approximate e-ink preview and continuous grayscale export share this transform.
[KCCP reference code](https://github.com/MikalaiKryvusha/Krinik-Custom-CrossPoint/blob/main/tools/sleep_image.py) ·
[ImageMagick histogram stretching](https://usage.imagemagick.org/color_mods/) ·
[darktable tone mapping](https://docs.darktable.org/usermanual/5.8/en/module-reference/processing-modules/filmic-rgb/)
