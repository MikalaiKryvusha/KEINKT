# KEINKT Image Editor — crop and prepare sleep-screen photos

**Created** 2026-12-05 · **Parent** [GOAL.md](../GOAL.md) · **Status** Planned · **Outward** Standalone browser tool

## Goal and acceptance

Prepare a family photo as an Xteink X4 Pro sleep screen through one offline browser workflow.
The workflow is complete when the selected framing and grayscale treatment survive transfer to
a reader running KCCP-mama.

| Requirement | Check |
|---|---|
| Import a local PNG or JPEG and position a fixed-ratio crop | Portrait and landscape fixtures stay inside the source bounds. Pan and zoom preserve the output ratio and place the selected features where preview indicates. |
| Show the result before saving | Crop and grayscale use the same source region and tone parameters as the exported image. Label the simulated screen as an estimate and compare it with a measured KCCP reference. |
| Save a KCCP-mama sleep-screen BMP | An independent decoder confirms uncompressed 24-bit output at 800×480 or 480×800. The exact BMP opens in the sleep-screen mode documented for the tested firmware. |
| Apply the panel correction once | Reference images and a tone ramp show one firmware correction pass. Loading a preview curve leaves the exported bytes unchanged for the same crop and tone. |
| Run offline and handle failed input | Complete import, edit and export from the standalone HTML with networking disabled. Corrupt input produces a readable error and the next valid file opens. |
| Make a real device acceptance pass | On the target reader, inspect a group portrait, an individual portrait and a scene with both bright and dark areas. Record the firmware build, reading orientation, mode and owner verdict. |

Evidence and source contracts are in the [research notes](../researches/01_image_editor.md).

## Phases and gates

1. **Verify the firmware contract.** Reproduce the existing script export and establish which
   dimensions, storage paths, curve and orientation apply on KCCP-mama. Gate: document the target
   build and a reference BMP that survives the simulator or device path. Track physical-device
   verification separately when the simulator supplies the first evidence.
2. **Design the editing flow in KUIPS.** Map file selection, crop, screen preview, export and
   recovery from unreadable input. Check phone and desktop layouts. Gate: KUIPS sheet validates,
   both orientations fit the crop controls, and the flow surfaces which file goes on the reader.
3. **Implement and exercise single-image editing.** Add a standalone page under `image-editor/`.
   Cover file decoding, crop geometry, grayscale, preview and BMP byte layout. Gate: deterministic
   fixtures pass, the offline browser flow exports a file, and the Calibrator regression suite stays green.
4. **Accept on KCCP-mama.** Run the device checks above and iterate on the preview and tone defaults.
   Gate: the owner confirms the selected framing and rendering on the reader and the installation
   instructions match the verified mode. Update the bilingual README when the editor is available.
5. **Decide on collection processing.** Compare per-image editing time on the local collection and
   where a shared recipe helps. Gate: document whether the next increment needs a batch queue,
   per-photo exceptions or a quick save flow. The first release decision stays independent of batching.

The [phase 1 plan](02_epic01_recon_kccp_mama_contract.md) is the first operational plan.
Later phase plans follow the evidence from the preceding gate.
