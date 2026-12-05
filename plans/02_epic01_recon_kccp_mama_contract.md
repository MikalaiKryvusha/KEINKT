# Phase 1 — Verify the KCCP-mama sleep-screen contract

**Created** 2026-12-05 · **Parent** [Image Editor epic](01_EPIC_image_editor.md) · **Status** Planned

## Goal and acceptance

Establish a repeatable reference export and the firmware settings that display it. Close the phase
with the firmware identifier, supported orientations, the reference converter invocation, BMP byte
layout and one documented sleep-mode observation. Report simulation and hardware observations
separately where both are available.

## Operations

Epic anchor: **Verify the firmware contract.**

- [ ] Identify the precise KCCP-mama firmware build used by the target reader. Locate the corresponding
  simulator profile or firmware source. Record what the build supports for orientation, curve and storage.
- [ ] Make synthetic portrait and landscape inputs with corner marks, a mid-gray ramp and an off-center
  subject. Export with KCCP's `tools/sleep_image.py` and independently inspect BMP headers, row order
  and sample pixels. Preserve reproducible fixture generation and results for implementation tests.
- [ ] Run sleep-screen selection with the reference BMP in single-image mode at `/sleep.bmp` and in
  the rotation folder with two distinct test files. Verify the reading orientation and check a ramp
  with the picture curve toggled. Record files, steps and results by test mode.
- [ ] Select three local photos covering group composition, a tall portrait, and difficult tones.
  Use them for a private comparison and record only the framing and tone observations needed for design.
- [ ] Write the verified contract and open design questions in the phase result. Use that result to
  set the states and fixtures for the upcoming KUIPS sheet.
