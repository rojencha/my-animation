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
