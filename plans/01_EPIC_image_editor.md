# KEINKT Image Editor — crop and prepare sleep-screen photos

**Created** 2026-12-05 · **Parent** [GOAL.md](../GOAL.md) · **Status** Released in 2.0.0, device acceptance pending · **Outward** Standalone browser tool

## Goal and acceptance

Prepare a collection of family photos as Xteink X4 Pro sleep screens through an offline gallery.
On 2026-12-06 the owner specified a plus card for adding images, an applied crop and suggested tone
recipe for each photo, and one batch action that saves the results into the selected output folder.
The owner approved the gallery as the MVP («хорошо как MVP.») and asked for the Calibrator language pattern, two themes
with the Calibrator dark palette as the default, and a draggable rotation scale in either direction.
The final mockup approval allows implementation work to begin.
Verify that the selected framing and grayscale treatment survive transfer to KCCP-mama.

| Requirement | Check |
|---|---|
| Add local PNG or JPEG photos from the plus card and apply each crop | The gallery retains distinct crop settings for at least three photos, including portrait and landscape. Pan and zoom preserve the output ratio and the crop stays within source bounds. |
| Straighten photos with a slider in the crop view | Drag left and right for fine changes, read the current angle, and apply the crop. Reopening retains the angle, and the preview shows the same crop without empty corners. |
| Offer Russian and English and two interface themes | Switching language updates controls and status text. A fresh session starts with the dark theme. The browser remembers language and theme changes. |
| Use the Calibrator dark surfaces and the KEINKT brand accent | The dark background and panels match the Calibrator colors. Primary actions, active selections and sliders use the pink from the KEINKT icon in both themes. |
| Open tone correction after applying the crop | KCCP Krinik is first and selected. Its pixels match the original Oblivion --recipe5 for the same integer crop and decoded RGB input. The only other choice is KCCP Krinik Auto, which adjusts midtones after the same recipe. |
| Show the result before saving | Crop and grayscale use the same source region and tone parameters as the exported image. Label the simulated screen as an estimate and compare it with a measured KCCP reference. |
| Save a KCCP-mama sleep-screen BMP | An independent decoder confirms uncompressed 24-bit output at 800×480 or 480×800. The exact BMP opens in the sleep-screen mode documented for the tested firmware. |
| Apply the panel correction once | Reference images and a tone ramp show one firmware correction pass. Loading a preview curve leaves the exported bytes unchanged for the same crop and tone. |
| Run offline and handle failed input | Complete import, edit and export from the standalone HTML with networking disabled. Corrupt input produces a readable error and the next valid file opens. |
| Save the whole gallery to an output folder | One run writes one BMP per prepared image into the selected folder and reports the result per photo. Repeated names preserve existing files. An interrupted or failed write can be retried for the unfinished images. |
| Make a real device acceptance pass | On the target reader, inspect a group portrait, an individual portrait and a scene with both bright and dark areas. Record the firmware build, reading orientation, mode and owner verdict. |

Evidence and source contracts are in the [research notes](../researches/01_image_editor.md).

## Phases and gates

1. **Verify the firmware contract.** Reproduce the existing script export and establish which
   dimensions, storage paths, curve and orientation apply on KCCP-mama. Gate: document the target
   build and a reference BMP that survives the simulator or device path. Track physical-device
   verification separately when the simulator supplies the first evidence.
2. **Design the gallery flow in KUIPS.** Approved on 2026-12-06. Desktop and phone sheets cover
   adding photos, applying a crop, choosing a tone recipe, and the result of a two-photo batch.
   The rotation label and dark palette follow the owner's final corrections.
3. **Implement and exercise gallery preparation.** Add a standalone page under `image-editor/`.
   Cover import, crop, tone selection and preview, BMP encoding and folder writes. Use the
   kept KCCP recipes as reference candidates. Gate: deterministic fixtures pass, the offline
   browser flow writes a batch, and the Calibrator regression suite stays green.
4. **Accept on KCCP-mama.** Run the device checks above and iterate on the preview and tone defaults.
   Gate: the owner confirms the selected framing and rendering on the reader and the installation
   instructions match the verified mode. Update the bilingual README when the editor is available.
5. **Exercise the family collection.** Run the gallery on a larger mix of local inputs.
   Gate: record time and resource use, preserve per-photo settings and confirm recovery after a failed export.

The [phase 1 plan](02_epic01_recon_kccp_mama_contract.md) is the first operational plan.
Later phase plans follow the evidence from the preceding gate.

## Implementation order within the editor

| Slice | Output | Verification |
|---|---|---|
| Rendering and BMP | A shared crop and tone renderer and an uncompressed 24-bit BMP encoder, with no panel correction baked into the file | Compare pixels in a ramp and asymmetric image against phase 1 references. Cover filename-independent BMP headers, row order and row padding. |
| Offline gallery | The approved interface with per-photo settings, PNG and JPEG input, and preview | Reopen three distinct crops after switching theme and language. Rotate to both limits with no empty pixels. Verify corrupt input recovery and EXIF orientation. |
| Tone recipes | Base grayscale, explainable recommendations and the KCCP reference recipe | Evaluate representative dark and bright crops. Confirm the result matches the preview crop, and a preview-only device curve leaves the BMP unchanged. |
| Batch writing | A user-selected output directory and per-file results | Write into a temporary directory, read back each BMP, preserve pre-existing names, and retry a failed write without touching successful files. |
| Release checks | A standalone offline HTML file ready for validation on the reader | Load from disk with networking disabled, complete the gallery flow in the target browser, then repeat representative cases on KCCP-mama. |
