# KEINKT — Local Image Editor MVP verification

**Created:** 2026-12-06

- The standalone `image-editor/index.html` opens from disk. It contains the gallery, processing code,
  both translations and both themes. The build reproduces it with `node image-editor/build.mjs`.
- `node --test image-editor/tests/processing.test.mjs` passed six cases. The new BMP encoder produced
  1,152,000 pixel bytes identical to KCCP's converter for each of the two grayscale reference rasters.
  ImageMagick reopened both sizes. The crop tests included angle and pan limits.
- `node image-editor/tests/editor-smoke.mjs` ran in offline Chromium. It imported three PNG and JPEG
  photos with independent edits, including an EXIF-rotated JPEG. A corrupt file left the valid entries
  available. The picker was substituted with an origin-private directory handle for this test. The browser
  wrote real files to that directory, retained the pre-existing name, and completed a retry after an
  injected write failure. The smoke reopened the BMP headers.
- The KCCP-mama simulator opened BMPs exported by the browser. The four reference cases passed for
  single-image mode, the active picture curve, and portrait and landscape images in sequence.
- `node calibrator/test.mjs` passed all 12 scenarios. The local KUIPS sheets passed their checks and use
  the graphite values from the Calibrator and pink `#FF1A8C` from the KEINKT icon.

The local candidate is ready for the [native folder and real-reader checks](../plans/05_epic01_mvp_reader_acceptance.md).
