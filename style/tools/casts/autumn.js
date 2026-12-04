// AUTUMN cast (FW26): "luxury lumberjack" tartan shackets, non-basic leather jackets, Western suede + cowboy hats,
// chunky cardigans, houndstooth capes, utility vests, leopard coats + statement bracelets, corduroy. House face.
import { person, HATS, GLASSES, PROPS } from './wardrobe.js';
export const TITLE = 'AUTUMN CAST · FW26';
const idle = { lean: 2, step: 0.06, tilt: -3, arms: [[-1, [-0.14, 0.26], [-0.06, 0.5]], [1, [0.14, 0.26], [0.06, 0.5]]] };
const holdR = { ...idle, arms: [[-1, [-0.14, 0.26], [-0.06, 0.5]], [1, [0.2, 0.14], [0.22, -0.04]]] };
const holdL = { ...idle, arms: [[-1, [-0.2, 0.14], [-0.22, -0.04]], [1, [0.14, 0.26], [0.06, 0.5]]] };
const pockets = { ...idle, arms: [[-1, [-0.1, 0.3], [0.02, 0.56]], [1, [0.1, 0.3], [-0.02, 0.56]]] };

export const NIA = person({ name: 'NIA', role: 'tartan shacket', skin: 'deep', expr: 'neutral', pose: idle,
  outfit: { base: ['#f2e8d6', 'waffle'], neck: 'turtle', neckCol: '#f2e8d6', layer: { kind: 'open', col: '#b8333a', fab: 'tartan', accent: '#1f3f6b', pocket: true } },
  hair: ['puff', '#1b1416'], bag: ['mini', '#6a3a24'] });
export const OSCAR = person({ name: 'OSCAR', role: 'oxblood leather jacket', skin: 'warm', expr: 'cool', pose: pockets,
  outfit: { base: ['#8a8f99', 'terry'], neck: 'hood', layer: { kind: 'open', col: '#5c1f26', fab: 'leather', lapel: true } },
  hair: ['slick', '#1b1416'], glasses: GLASSES.rect('#1b1517') });
export const IRIS = person({ name: 'IRIS', role: 'suede Western + cowboy hat', skin: 'light', expr: 'smug', pose: idle,
  outfit: { base: ['#f4ead4', 'linen'], neck: 'collar', layer: { kind: 'open', col: '#b9824e', fab: 'suede', collar: '#9a6a3c', pocket: true }, belt: '#3a2620' },
  hair: ['long', '#b5482a', { wave: 0.05, len: 0.95 }], hat: HATS.cowboy('#d8b98a') });
export const SAMIR = person({ name: 'SAMIR', role: 'chunky cardigan, book', skin: 'tan', expr: 'think', pose: holdL,
  outfit: { base: ['#3d5a4a', 'waffle'], neck: 'crew', layer: { kind: 'open', col: '#e3d2b2', fab: 'chunky', pocket: true } },
  hair: ['sidepart', '#1d1416'], glasses: GLASSES.round('#8a5a34'), prop: PROPS.book(-1, '#c96a3a') });
export const BEA = person({ name: 'BEA', role: 'houndstooth cape', skin: 'brown', expr: 'cool', pose: idle,
  outfit: { base: ['#1b1517', 'velvet'], neck: 'turtle', neckCol: '#2a2226', layer: { kind: 'cape', col: '#f2ece0', fab: 'houndstooth', accent: '#1b1517' } },
  hair: ['bob', '#1b1416', { bangs: true }], glasses: GLASSES.oversized('#6a3a24', 'rgba(70,35,20,0.85)'), bag: ['mini', '#c7323a'] });
export const JONAH = person({ name: 'JONAH', role: 'camo utility vest', skin: 'light', expr: 'neutral', pose: holdR,
  outfit: { base: ['#ece4d2', 'waffle'], neck: 'buttons', layer: { kind: 'vest', col: '#7d8a5a', fab: 'camo' } },
  hair: ['crop', '#7a4f30'], hat: HATS.beanie('#d9682f', 'ribbing'), prop: PROPS.hotCup(1) });
export const MEERA = person({ name: 'MEERA', role: 'leopard coat, bracelets', skin: 'tan', expr: 'smug', pose: holdL,
  outfit: { base: ['#c9a06a', 'chunky'], neck: 'turtle', neckCol: '#c9a06a', layer: { kind: 'open', col: '#d9a35c', fab: 'leopard', accent: '#3a2420', lapel: true, long: 0.7 } },
  hair: ['lowbun', '#1d1416'], prop: PROPS.bracelets(-1, '#e2b545') });
export const LEON = person({ name: 'LEON', role: 'corduroy overshirt (kid)', skin: 'brown', expr: 'surprised', pose: holdR, torso: 0.8, legs: 0.78, tw: 0.62,
  outfit: { base: ['#f2c230', 'waffle'], neck: 'crew', layer: { kind: 'open', col: '#b5562a', fab: 'corduroy', pocket: true } },
  hair: ['curls', '#1b1416'], prop: PROPS.leaf(1) });
export const AUTUMN = [NIA, OSCAR, IRIS, SAMIR, BEA, JONAH, MEERA, LEON];
