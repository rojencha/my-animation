# Remotion project

All compositions of the skill (1080x1920, 30 fps). Requires Node 18+.

Install the dependencies:

```bash
npm install
```

Open the studio:

```bash
npx remotion studio src/index.ts
```

Render a style test (use `--gl=swangle` on a machine without a GPU):

```bash
npx remotion render src/index.ts StyleTestShort out/test.mp4 --codec h264 --crf 16
```

## Layout
- `src/Root.tsx`: registers the compositions.
- `src/videos/<name>/`: one folder per short. Each is self-contained:
  - **story:** `story.ts`
  - **characters:** `toon.ts`, `cast.ts`, `cardshade.ts`
  - **world:** `build.ts`, `paint.ts`, `sets.ts`, `world.ts`, `lights.ts`, `shade.ts`
  - **post:** `ink.ts`, `lensblur.ts`, `grade.ts`
  - **effects:** `fx*.ts`
  - **composer:** `<Name>.tsx`
- `scripts/`:
  - `bridge-stills.mjs`: stills, e.g. `COMP=MondayShort node scripts/bridge-stills.mjs out/x_ 100,400 0.5`
  - `short_qa.py`: frame-by-frame QA
  - `sbs_sheet.py`: side-by-side sheets
  - `render_*_1080.sh`: chunked renders (set `REMOTION_TMP` and optionally `CHROME_PATH`)

To start a new short, copy `src/videos/styletest/` (the current look), rename the component, register it in
`Root.tsx`, and replace `story.ts` and the scene functions in `cast.ts` with your story.
