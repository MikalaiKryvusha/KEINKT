# KEINKT — KAIF 2.10 installation on Windows
**Delivered upstream:** https://github.com/MikalaiKryvusha/KAIF/issues/215

## Chronology

- 2026-12-05, UTC+03:00. Clean install into [KEINKT](https://github.com/MikalaiKryvusha/KEINKT)
  at `05d4cfbb2ed0584fa8a147f6402dca42619f076c`, with the existing owner-authored goal.
- [Stable v2.10](https://github.com/MikalaiKryvusha/KAIF/releases/tag/v2.10) points to
  `3dd89f5134f55f7f6ae00054d2efb0e7919397c2`. The loader used that release's explicitly versioned asset URL.
- `KAIF-BOOT: node v24.15.0`
- `KAIF-BOOT: loader written`
- `KAIF-BOOT: loader exit 0`
- Both downloaded artifacts passed SHA-256 verification. Install used Russian, standard mode and six agent adapters.
  Adaptation recorded the canonical name from the project's README, selected `programming` and installed the
  release's public author-voice snapshot as an ignored local file.

## Friction and cold-start observations

1. The old project STATUS called 2.10 work in progress. The stable GitHub tag now supplies the intended installer.
2. The public author snapshot is a separate repository file. The adaptation used the tagged blob and verified its Git hash.
3. The adaptation's final item describes running `verify-final` before recording `checkpoint verify`.
   The verifier checks the latter along with the other checkpoints and removes the checklist on success.
   Record the checkpoint before the final verifier, then check that the temporary files are gone.

## Verification

- Verdict **VERIFIED WITH CAVEATS**. `node .kaif/kaif-core.mjs check` reported
  `manifest satisfied: 118 files + 232 agent artifacts present`. Fresh-session hook events are outside this run.
- Claude Code wrote 16 registrations. Codex wrote 18 project registrations. Kimi already had its 19
  dispatcher registrations, and the installer left them in place. Hook trust and live execution remain unobserved.
- `node calibrator/test.mjs` passed all 12 scenarios after installation. Offline Chrome opened the local
  page and downloaded a 256-value `panel_curve.txt` from the demo, with zero page errors.
- GitHub Pages returned HTTP 200 for the Calibrator. The installation diff leaves `calibrator/`, `LICENSE`
  and the bilingual README intact. The owner's `GOAL.md` retained its original SHA-256.
- After delivery, `node .kaif/kaif-core.mjs verify-final` passed and removed the bootstrap, loader,
  adaptation task and installer directory. A follow-up `check` satisfied the manifest.

## Follow-up from the published checkout

- A fresh Windows checkout with `core.autocrlf=true` reported 76 drifted mirrors in `.agents/skills/`
  and `.kimi-code/skills/`. The source and mirrors had CRLF on disk. KAIF's byte comparison against
  regenerated text reported drift. KEINKT pins canonical and mirrored `SKILL.md` files, along with
  Roo command mirrors, to LF in `.gitattributes`.
- The owner approved the 18 Codex hook registrations. `node .kaif/hooks/codex-context.mjs --alive`
  returned `No KAIF Codex hook observed in this thread.` A live event remains unverified.
