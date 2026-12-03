# INK-PILL CAST: a Claude Code character skill

A house style for premium 2D cartoon characters in 3D-world videos, with a drawing library, themed casts and render tools.
Claude follows `SKILL.md`. The spec is `STYLE_GUIDE.md`.

| | |
|---|---|
| ![style guide](sheets/STYLE_GUIDE.png) | ![house cast](sheets/house_cast.png) |
| ![Japan tradition cast](sheets/japan_cast.png) | ![Nepal tradition cast](sheets/nepal_cast.png) |

## Install
Unzip into your Claude Code skills folder so you get `~/.claude/skills/ink-pill-characters/SKILL.md`. Then:

```bash
cd ~/.claude/skills/ink-pill-characters && npm install
```

```bash
npx playwright install chromium
```

Then ask Claude, for example: "make me 10 Viking characters in my house style", or "make a cast sheet for my script".

## Render
```bash
node scripts/render.js 'cast.html?cast=japan' sheets/japan_cast.png
```
```bash
node scripts/render.js guide.html sheets/STYLE_GUIDE.png
```
```bash
npm i three
```
```bash
node scripts/render.js 'shots.html?s=A' sheets/shot_A.png --frame
```
`npm run sheets` re-renders every cast sheet and the guide.

## Add a cast
1. Copy `tools/casts/_template.js` to `tools/casts/<theme>.js`.
2. Rename the export to `<THEME>`.
3. Add one preset per character.
4. Render it with `cast.html?cast=<theme>`.

See STYLE_GUIDE §10 and the workflow in SKILL.md.
