# Oblivion recipe comparison · 2026-12-18

The shipped 2.0.0 derived its own parameters. Its tests required a midtone to change with the
surround even beyond the blur radius. The owner wanted the original recipe preserved.

## Reference [TESTED]

- Compare with KCCP `tools/sleep_image.py` (last change 7a52b12), Pillow 12.3.0, plain
  `--recipe5` without optional color, panel, book or step transforms. The original autocontrast
  still clips 0.3% at the low end. All recipe parameters stay fixed.
- Run `node image-editor/build.mjs --check`, `node --test image-editor/tests/processing.test.mjs`
  and `node image-editor/tests/editor-smoke.mjs`. Offline Chromium checks the two choices,
  selection persistence and the full exported BGR payload against a reference SHA-256.
  Reproduce with a 1000×600 RGB chart with channels x, y and x XOR y modulo 256.
  Run the script with `chart.ppm chart --recipe5` and hash chart.bmp from byte 54.
- All 98 private unrotated PNG crops matched KCCP grayscale, Lanczos and tone_gentle
  pixel for pixel before labels. Verified the labeled files outside their badges.
  The reference used the same integer crop origin, including manually shifted frames.
  Arbitrary straightening, transparent pixels, embedded profiles and different JPEG decoders
  are outside this parity claim.

## Auto [TESTED] · visual preference [NOT-TESTED]

After recipe5, estimate brightness as (P25 + 2 × P50 + P75) / 4. Move midtones 55% of
the way toward 110, limited to 24 levels. A smooth weight peaks at 132 and falls to zero
at 32 and 232. These are experimental settings pending reader feedback. No extra sharpening.
Of 98 pairs, 75 lifted midtones, 21 darkened them, and 5 and 43 were unchanged apart from
labels. Protected shadows and highlights matched throughout. The physical screen and firmware
dithering still need owner review. Keep private files outside the repository.
