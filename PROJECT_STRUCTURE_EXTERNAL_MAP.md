# KEINKT — External structure map

| Path | Role |
|---|---|
| `calibrator/index.html` | Standalone Calibrator published through GitHub Pages |
| `calibrator/test.mjs` | Synthetic response and card format tests |
| `calibrator/design/` | KUIPS manifests and generated desktop, tablet and phone sheets |
| `design/` | Bilingual README illustrations and project icon |
| `package.json`, `package-lock.json` | KAIF commands and KUIPS development dependency |
| `GOAL.md`, `STATUS.md`, `MASTER_PLAN.md` | Owner objective, current work and roadmap |
| `plans/`, `researches/`, `reports/` | Implementation plans, research and evidence |
| `.kaif/` | Framework runtime, settings and canonical skills |

Published tools open directly from disk. Development tools and generated sheets live beside the
product page. GitHub Pages serves the same static files from `main`.

Open `README.md` for the user workflow, `STATUS.md` for the current tasks and
`calibrator/index.html` for the released tool. Run `node calibrator/test.mjs` from the repository root.
The [Image Editor epic](plans/01_EPIC_image_editor.md) records the route to a second tool.
