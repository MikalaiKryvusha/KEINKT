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
  The first release is scoped to the single-photo workflow. Collection processing is assessed after device acceptance.

## Carry-over backlog

- Documentation for installing and reloading curves in `/.crosspoint/` is on `main` since `a176601`.
  Release 1.0.1 is an owner decision.
- Accepted Calibrator P3 remains open. Existing result notes retain their original language after switching UI language.
- The stale `fix/curve-config-directory` branch is retained pending owner direction.
- CrossPoint PR #4377 is tracked in the sibling KCCP project.
