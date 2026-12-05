# Image Editor — implement the crop, tone and BMP pipeline

**Created:** 2026-12-06 · **Parent:** [Image Editor epic](01_EPIC_image_editor.md) · **Status:** Verified

## Goal and acceptance

Build the renderer and encoder behind the approved gallery. A crop, including its fine rotation, must
produce the same geometry in the preview and in the BMP. Tone processing yields continuous gray
values. The physical screen conversion remains in KCCP-mama.

| Check | Expected observation |
|---|---|
| Transform the same image in both orientations | The crop stays within the rotated source at −10°, 0° and +10° and encodes at 800×480 or 480×800. |
| Encode an asymmetric ramp and an odd-width fixture | An independent BMP reader sees ordered corner pixels, 24 bits per pixel and aligned rows. |
| Prepare representative tone inputs | The base conversion retains their luminance ordering. The recommended transform returns bounded, reproducible values and the selected recipe has a visible effect. |

## Steps

Epic anchor **Implement and exercise gallery preparation.**

- [x] Move the crop geometry from the approved prototype into a browser-independent module.
  Keep the selected crop center in source coordinates. Verify bounds on the full-frame and zoomed cases.
- [x] Adapt the standalone Calibrator's BMP layout to encode the gallery's grayscale data.
  Check an odd-width fixture in the editor core suite and compare a real-size generated file with the
  reference format established in [phase 1](02_epic01_recon_kccp_mama_contract.md).
- [x] Add deterministic luminance and tone preparation, including the documented KCCP preset.
  Verify synthetic examples for recommendations, black and white limits and recipe output.

Run `node --test image-editor/tests/processing.test.mjs` for the core and
`node calibrator/test.mjs` for the released tool's regression suite.
