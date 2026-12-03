# Changelog

## 2.1.0 (2026-12-03): skin tones
- **Skin tones:** `o.skin` with six tones (`SKINS` in `cast2d.js`: porcelain, light, warm, tan, brown, deep). The highlight and blush adapt to the tone.
- **Casts:** every cast (house, Japan, Nepal and First Night) now mixes tones. STYLE_GUIDE §5 has the rules.
- **First Night cast** (`casts/italy.js`): Sam the traveller, four Rome locals and the sleep-lab pair.
- **Fix:** Ganesh's tweed texture now uses the right colours.

## 2.0.0 (2026-12-03): standalone skill
- INK-PILL CAST is now its own skill and the only character spec. The older gumdrop-head character guideline is removed.
- Includes:
  - the drawing library `tools/cast2d.js`;
  - shared cast helpers in `tools/casts/kit.js`;
  - a cast template;
  - the house, Japan and Nepal casts;
  - one sheet page for any cast;
  - the style guide page;
  - the four lit 3D shot recipes.
- `scripts/render.js` renders any page to a PNG and serves the pages itself.

## 1.x (2026-12-03): built inside the cartoon-3d-short skill
- **Construction and cinematography:** matched one-on-one against private reference frames, first as cut-outs and then as four lit shots.
- **House cast:** Maya, Dev, Nani and Leo.
- **Big-cast support:** skirts and robes, props in the hands and on the back, and the drawing-order rules.
- **Themed casts:** the Japan tradition cast (10) and the Nepal tradition cast (10).
