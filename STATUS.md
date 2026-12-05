# STATUS — KEINKT

## Language

Agent-facing plans, research, reports and commit messages use English. Owner-facing documents and conversation
use Russian. The public README is bilingual.

## Current state

- Calibrator 1.0.0 is live on [GitHub Pages](https://mikalaikryvusha.github.io/KEINKT/calibrator/).
  `node calibrator/test.mjs` passed all 12 scenarios on Node.js 24.15.0. An offline Chrome run downloaded the
  256-value curve from the embedded example.
- KAIF 2.10 is installed from the stable release. Details and registration checks are in the
  [field report](reports/KAIF_UPDATES/KEINKT_KAIF_2.10_INSTALL_REPORT.md).
- KUIPS 1.3.1 is installed as a development dependency. Desktop, phone and tablet Calibrator sheets each passed
  `kuips check` with zero findings and loaded all ten frames in offline Chromium.
- The [Image Editor epic](plans/01_EPIC_image_editor.md) starts with [verification of the KCCP-mama output contract](plans/02_epic01_recon_kccp_mama_contract.md).
  The owner specified a gallery, per-photo crop and tone suggestions, and one batch export into a folder.
  The owner approved the gallery flow for the MVP. The prototype uses local family photos under
  `image-editor/design/` and offers Russian and English, dark and light themes, and a ±10° straightening slider.
  Desktop and phone checks in offline Chromium confirmed theme and language persistence, a mouse and
  touch drag, and opaque 800×480 and 480×800 previews at the angle limits.
  The KUIPS mockup demonstrates the batch states. The [standalone Editor](image-editor/index.html)
  now renders and writes real BMPs.
  The owner reviews the Editor in KUIPS. The local KEINKT project opens at
  `http://127.0.0.1:4747/p/keinkt/image-editor/design/flow-map.html` and lists the desktop and phone
  sheets in Russian and dark theme, a desktop light theme sheet in English, and three Calibrator sheets.
  The dark surfaces match the Calibrator and primary controls use the KEINKT icon's pink.
  The standalone Editor implementation follows the approved flow.
  Applying a crop opens tone correction and preselects the adaptive KCCP Krinik filter.

## Autonomous MVP work

1. Complete. [KCCP-mama BMP reference](reports/01_image_editor_bmp_reference.md) verified in four simulator cases.
2. Complete. [The crop, tone and BMP pipeline](plans/03_epic01_mvp_processing.md) passed the core tests.
3. Complete. [Offline gallery and batch export](reports/02_image_editor_mvp.md) passed local browser and simulator checks.
4. Pending. [Native folder and real-reader checks](plans/05_epic01_mvp_reader_acceptance.md).

## Carry-over backlog

- Documentation for installing and reloading curves in `/.crosspoint/` is on `main` since `a176601`.
  Release 1.0.1 is an owner decision.
- Accepted Calibrator P3 remains open. Existing result notes retain their original language after switching UI language.
- The stale `fix/curve-config-directory` branch is retained pending owner direction.
- CrossPoint PR #4377 is tracked in the sibling KCCP project.
