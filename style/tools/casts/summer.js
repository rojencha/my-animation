// SUMMER cast (SS26): linen camp shirts, crochet, tie-dye, seersucker, blokecore mesh jerseys, eyelet sundresses,
// straw hats, cat-eye sunglasses, terry polos. House INK-PILL face for everyone.
import { person, HATS, GLASSES, PROPS, both } from './wardrobe.js';
export const TITLE = 'SUMMER CAST · SS26';
const idle = { lean: 2, step: 0.06, tilt: -3, arms: [[-1, [-0.14, 0.26], [-0.06, 0.5]], [1, [0.14, 0.26], [0.06, 0.5]]] };
const holdR = { ...idle, arms: [[-1, [-0.14, 0.26], [-0.06, 0.5]], [1, [0.2, 0.14], [0.22, -0.04]]] };
const holdL = { ...idle, arms: [[-1, [-0.2, 0.14], [-0.22, -0.04]], [1, [0.14, 0.26], [0.06, 0.5]]] };

export const KOFI = person({ name: 'KOFI', role: 'linen camp shirt', skin: 'deep', expr: 'laugh', pose: holdR,
  outfit: { base: ['#f3e7cf', 'floral', '#e5677a'], neck: 'collar', collarCol: '#f8eedb', chain: '#e2b545' },
  hair: ['crop', '#1b1416'], glasses: GLASSES.oversized('#1b1517'), prop: PROPS.iceCream(1) });
export const LANI = person({ name: 'LANI', role: 'crochet top, net bag', skin: 'brown', expr: 'neutral', pose: idle,
  outfit: { base: ['#f4ead4', 'crochet', '#e8a33c'], neck: 'square', skirt: ['#e9d9b8', 'linen', null, 0.5] },
  hair: ['long', '#2a1a14', { wave: 0.04, len: 1.1 }], bag: ['net', '#2f9e9a'] });
export const TOM = person({ name: 'TOM', role: 'tie-dye tee, shades up', skin: 'light', expr: 'smug', pose: holdR,
  outfit: { base: ['#9fe0c8', 'tiedye', '#ff8fab'], neck: 'crew' },
  hair: ['buzz', '#a87a4a'], hat: HATS.sunnies('#e5473b'), prop: PROPS.bottle(1, '#f2c230') });
export const AISHA = person({ name: 'AISHA', role: 'seersucker + straw hat', skin: 'warm', expr: 'love', pose: idle,
  outfit: { base: ['#f6dc84', 'seersucker'], neck: 'square', skirt: ['#f6dc84', 'seersucker', null, 0.66, 4] },
  hair: ['lowbun', '#1d1416'], hat: HATS.sunhat('#e8cf98', '#1b1517'), bag: ['mini', '#f4ead4'] });
export const DIEGO = person({ name: 'DIEGO', role: 'blokecore mesh jersey', skin: 'tan', expr: 'laugh', pose: idle,
  outfit: { base: ['#2f9e5a', 'mesh'], neck: 'v', under: '#2f9e5a', hem: '#f6f4ee', chain: '#d8dbe0' },
  hair: ['curls', '#1b1416'], bag: ['sling', '#1b1517'] });
export const HANNAH = person({ name: 'HANNAH', role: 'eyelet sundress, cat-eyes', skin: 'porcelain', expr: 'cool', pose: holdL,
  outfit: { base: ['#fbf8f0', 'eyelet'], neck: 'square', skirt: ['#fbf8f0', 'eyelet', null, 0.6] },
  hair: ['twobraids', '#c96a3a'], glasses: GLASSES.cateye('#e5473b'), prop: PROPS.bracelets(-1, '#2f9e9a') });
export const RYU = person({ name: 'RYU', role: 'terry polo, film camera', skin: 'light', expr: 'think', pose: holdR,
  outfit: { base: ['#e8783a', 'terry'], neck: 'collar', collarCol: '#f2a06a', hem: '#d0652c' },
  hair: ['curtain', '#1b1416'], prop: PROPS.camera(1) });
export const SUMMER = [KOFI, LANI, TOM, AISHA, DIEGO, HANNAH, RYU];
