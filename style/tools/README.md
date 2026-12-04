# style/tools: render the house cast

- `cast2d.js`: the drawing library (spec: `../STYLE_GUIDE.md`).
- `sheet.html`: the cast sheet with the expression panel.
- `guide.html`: the one-page visual guide (`../sheets/STYLE_GUIDE.png`).
- `shots.html?s=A|B|C|D`: the four lit 3D shot recipes (three.js, 540×960 at 2×).

**Setup:** link three.js, then serve this folder.
```bash
ln -s <remotion-project>/node_modules/three style/tools/three
```
```bash
cd style/tools && python3 -m http.server 8765 --bind 127.0.0.1
```

**Render:**
```bash
node shot_sheet.js 'sheet.html?v=1' cast.png
```
```bash
node shot_frame.js 'shots.html?s=A' shot_A.png
```
`shot_frame.js` uses swiftshader, so it needs no GPU.

**Add a character:** copy a preset in `cast2d.js` (`maya`, `dev`, `nani`, `leo`) and change the cloth colour,
texture, cross element and signature. Then check it against the guide's checklist (STYLE_GUIDE §9).

## Expanded character sheets
- `cast2d.js` exports `EXPRS` (18 expressions) and `POSES` (10 named poses). Use them as `{ ...preset, expr: 'worried', pose: POSES.point }`.
  - Expressions: neutral, cool, smug, shock, angry, sad, laugh, sleep, tired, surprised, cry, think, embarrassed, worried, determined, wink, love, disgust.
  - Poses: idle, walk, point, wave, cheer, shrug, think, crossed, hips, clasp. Hands are drawn before the head, so a hand on the face is hidden.
- `model.html?cast=<cast>&name=<NAME>` is one character's model sheet:
  - views: front, facing the other way, seated;
  - the palette, sampled from the drawing;
  - all expressions as busts;
  - all poses.
- `roster.js` lists every cast and its characters. Variants such as "JAMES · AWAY" fold into one character.
- `lineup.html` shows every character from every cast on one page at one scale.
- `casts/citylife.js` is the CITY LIFE cast: ten everyday people (PRIYA, OMAR, ZOE, GRACE, KAI, NOOR, MILES, LUZ, THEO, MEI).

**Render** (with the server running):
```bash
node render_models.js          # every model sheet -> ../sheets/model/<cast>_<name>.png (or: node render_models.js hug japan)
```
```bash
VW=2400 node sheet_full.js lineup.html ../sheets/LINEUP.png
```
```bash
node sheet_full.js 'cast.html?cast=citylife' ../sheets/citylife_cast.png
```
