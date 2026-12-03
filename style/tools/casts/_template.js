// TEMPLATE for a new themed cast. Copy to casts/<theme>.js, rename the export to <THEME> (upper case),
// then render: node scripts/render.js 'cast.html?cast=<theme>' sheets/<theme>_cast.png
// Rules (STYLE_GUIDE.md): house face + construction for everyone, one head signature each, a researched outfit,
// a fabric texture + formShade + one cross element on every torso, 2-4 colours, a posed stance, at most one prop.
import { INK, TAU, ribbing, quilt, tweed, cable, stripes, glossHair, formShade, eggPath, ink } from '../cast2d.js';
import { g, HAIR, GREY, line, fillInk, circle, scatter, cap, headband } from './kit.js';

export const TITLE = 'MY THEME CAST';

const ONE = {
  name: 'NAME', role: 'what they are', cloth: '#3fae9e',          // torso colour
  tw: 0.66, torso: 1.0, legs: 1.0,                                  // body: width 0.62-0.98 W, torso and leg length in W
  expr: 'cool', dir: 1, blush: 0,                                   // face from FACES, facing +1 right / -1 left
  skin: 'warm',                                                     // porcelain (house) / light / warm / tan / brown / deep, or a hex
  pose: { lean: -3, step: 0.06, tilt: 4, arms: [[-1, [-0.14, 0.24], [-0.06, 0.5]], [1, [0.14, 0.22], [0.1, 0.48]]] },  // [side, elbow, hand] offsets in W
  // skirt: { col: '#2e3d63', len: 0.6, flare: 0.14, pleats: 5, hem: '#e8b04a', texture: (x, y, w, h) => {} },   // robe / hakama / sari
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 10),  // fabric, clipped to the torso
  detail: (cx, top, tw, T, W) => { line([[cx - tw * 0.6, top + T * 0.1], [cx + tw * 0.6, top + T * 0.8]], W * 0.05, '#8a5a34'); },  // cross element (strap / sash / collar), clipped
  // behind: (cx, top, tw, T, W) => {},      // drawn BEFORE the torso: capes, wings, a basket on the back
  // propBack: (cx, top, tw, T, W) => {},    // drawn OVER the torso, under the arms: a sword or strap across the body
  // over: (cx, top, tw, T, W) => {},        // drawn on top of the torso: shawl, belt hardware, sheath
  hair: (cx, hy, W, H) => cap(cx, hy, W, H, HAIR, -0.33, 0.12),     // clipped to the head; keep the hairline above -0.27 H (the brows)
  // hairBack: (cx, hy, W, H) => {},         // behind the head: buns, long hair, side wings
  // hat: (cx, hy, W, H) => {},              // after the face: hats, headbands, tika, goggles (stay above -0.27 H)
  // prop: (hands, W, cx, top, tw, T) => {}, // after the arms, BEFORE the head: hands[-1] / hands[1] = [x, y]
};

export const MY = [ONE];   // rename to match the file name: casts/my.js -> export const MY
