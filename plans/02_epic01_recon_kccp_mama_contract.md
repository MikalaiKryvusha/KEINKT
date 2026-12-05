# Phase 1 — Verify the KCCP-mama sleep-screen contract

**Created** 2026-12-05 · **Parent** [Image Editor epic](01_EPIC_image_editor.md) · **Status** Simulator gate complete

## Goal and acceptance

Establish a repeatable reference export and the firmware settings that display it. The implementation
gate is a pair of independently decoded reference BMPs and a successful custom sleep-screen run on the
mama simulator. Record physical-reader results separately. The installed version on the target reader
is a condition for final acceptance.

## Operations

Epic anchor: **Verify the firmware contract.**

- [x] Record the source revision and build of the local `simulator_x4_pro_mama_win` profile.
  Read the custom sleep renderer and distinguish fixed orientation from By Image. Confirm the
  corresponding settings on the target reader during physical acceptance.
- [x] Produce synthetic landscape and portrait reference BMPs with asymmetric corners and a
  grayscale ramp using `KCCP/tools/sleep_image.py`. Check BM signature, 24 bits per pixel,
  uncompressed encoding, dimensions, bottom-up row order and equal RGB channels. Keep a reproducible
  generator and record the output hashes in a phase report.
- [x] Use a scratch simulator card to test single-image mode at `/sleep.bmp` and rotation with two
  files under `/sleep/`. Check the corners and orientation in the captured frame. Check the ramp
  with the picture curve toggled and record the firmware settings and simulator result for each case.
- [x] Record the verified contract and simulator scope in the phase result.
  Use the reference files to test the first editor renderer and BMP encoder.

Evidence and reproducible commands are in the [BMP reference report](../reports/01_image_editor_bmp_reference.md).
Comparison of local family photos and tones belongs to physical-reader acceptance.
