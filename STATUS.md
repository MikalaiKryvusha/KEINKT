# STATUS — KEINKT

## Language

Agent-facing plans, research, reports and commit messages use English. Owner-facing documents and conversation
use Russian. The public README is bilingual.

## Current state

- [KEINKT 2.0.0](https://github.com/MikalaiKryvusha/KEINKT/releases/tag/v2.0.0) is published from `cf64c23`
  with bilingual notes and one standalone Editor HTML asset. [Image Editor on GitHub Pages](https://mikalaikryvusha.github.io/KEINKT/image-editor/)
  serves the same bytes as the release asset.
- Calibrator 1.0.0 is live on [GitHub Pages](https://mikalaikryvusha.github.io/KEINKT/calibrator/).
  `node calibrator/test.mjs` passed all 12 scenarios on Node.js 24.15.0.
- KAIF 2.10 is installed from the stable release. Details and registration checks are in the
  [field report](reports/KAIF_UPDATES/KEINKT_KAIF_2.10_INSTALL_REPORT.md).
- The [Image Editor epic](plans/01_EPIC_image_editor.md) covers the gallery, straightening and batch export.
  The unreleased editor now offers exactly two choices. KCCP Krinik defaults to the original Oblivion
  `--recipe5` and KCCP Krinik Auto adjusts its midtones. See [verification](reports/03_oblivion_pair.md).
- KUIPS 1.3.1 is installed as a development dependency. The local sheet is
  `http://127.0.0.1:4747/p/keinkt/image-editor/design/flow-map.html`. The two editor layouts, light-theme English
  layout and private sample images live locally under `image-editor/design/`.

## Next session

1. Compare the 98 private pairs on the reader once reconnected. The old three-way set is obsolete.
   Follow [native folder and real-reader acceptance](plans/05_epic01_mvp_reader_acceptance.md).
   Confirm the actual dialog writes BMPs to a chosen desktop folder, then assess representative photos on KCCP-mama.
2. Editor build and regression commands are `node image-editor/build.mjs --check`,
   `node --test image-editor/tests/processing.test.mjs` and `node image-editor/tests/editor-smoke.mjs`.
   The [verification report](reports/02_image_editor_mvp.md) records browser and simulator evidence.

## Carry-over backlog

- Documentation for installing and reloading curves in `/.crosspoint/` is on `main` since `a176601`.
  Release 1.0.1 is an owner decision.
- Accepted Calibrator P3 remains open. Existing result notes retain their original language after switching UI language.
- The stale `fix/curve-config-directory` branch is retained pending owner direction.
- CrossPoint PR #4377 is tracked in the sibling KCCP project.
