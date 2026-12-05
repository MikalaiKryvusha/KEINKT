# Image Editor — connect the approved gallery to folder export

**Created:** 2026-12-06 · **Parent:** [Image Editor epic](01_EPIC_image_editor.md) · **Status:** Local gate verified

## Goal and acceptance

Ship one offline HTML file that starts with an empty gallery, processes local PNG and JPEG files, and
writes the prepared collection to a selected folder. A failed file must have its own result and the
other files must remain available for processing or retry.

| Case | Expected observation |
|---|---|
| Gallery and editing | Add images through «+», apply independent crops and recipes, and reopen each edit. |
| Folder and names | Two supplied images produce two BMPs under the selected folder. Existing names keep their files and the new BMPs get distinct names. |
| Failure | Folder cancellation leaves the collection intact. A failed write is reported by filename. Retry keeps previous successful outputs. |
| Offline | Load the standalone file with networking disabled. Both translations and themes work and the full edit sequence completes. |

Epic anchor **Implement and exercise gallery preparation.**

- [x] Rebuild the approved gallery from local source files as one standalone HTML file. Exclude all
  personal photo assets. Preserve the crop, themes, Russian and English, and per-photo status.
- [x] Connect the shared processing pipeline to preview and folder writing. Request write access in
  the folder button, process one image at a time, and report each result after the stream closes.
- [x] Run the offline browser flow with original test images and read back output from the browser's
  sandboxed file system. Run the independent encoder suite and the Calibrator regression suite.
  Leave a native folder-picker smoke and physical-reader observation for acceptance.

[Local implementation verification](../reports/02_image_editor_mvp.md).
