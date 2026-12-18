# KEINKT — Internal architecture map

| Component | Responsibility |
|---|---|
| Editor | `image-editor/processing.mjs` crops to grayscale, resizes with Lanczos and applies Oblivion recipe5, optionally followed by Auto. `src/editor.mjs` uses that result for both preview and BMP. Only the preview simulates four shades. |
| Calibrator UI | File input, demo, manual alignment, results and downloads in English and Russian |
| Calibrator core | Detect four markers, rectify perspective, sample 33 patches and estimate an inverse tone curve |
| Panel curve | Represent the correction as 256 indexed values |
| KUIPS manifest | Describe screen states, capture settings and links for each generated sheet |

KCCP draws the card. The browser decodes the photo, measures the panel, and exports
`panel_curve.txt` for pictures or `panel_curve_book.txt` for books. A second calibration can
use a photo of a corrected card together with the existing curve.

The Calibrator processes images on the device. `calibrator/test.mjs` runs the core from the
shipped file. The editor roadmap tracks export compatibility and the boundary between
browser preview and KCCP tone correction.
