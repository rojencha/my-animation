// WINTER cast (FW26): long puffers, faux fur, funnel necks, Fair Isle, bouclé, sherpa, trapper hats, herringbone coats
// with tartan scarves, berets, velvet for the holidays. House INK-PILL face for everyone.
import { person, HATS, GLASSES, PROPS, props } from './wardrobe.js';
export const TITLE = 'WINTER CAST · FW26';
const idle = { lean: 2, step: 0.06, tilt: -3, arms: [[-1, [-0.14, 0.26], [-0.06, 0.5]], [1, [0.14, 0.26], [0.06, 0.5]]] };
const holdR = { ...idle, arms: [[-1, [-0.14, 0.26], [-0.06, 0.5]], [1, [0.2, 0.14], [0.22, -0.04]]] };
const hug = { ...idle, arms: [[-1, [-0.06, 0.3], [0.12, 0.38]], [1, [0.06, 0.3], [-0.12, 0.38]]] };

export const YUKI = person({ name: 'YUKI', role: 'long puffer, pom beanie', skin: 'porcelain', expr: 'neutral', pose: idle,
  outfit: { base: ['#9fb89a', 'puffer'], layer: { kind: 'closed', col: '#9fb89a', fab: 'puffer', long: 0.72 }, scarf: ['#f2ece0', 'chunky'] },
  hair: ['long', '#1b1416', { len: 0.8 }], hat: HATS.beanie('#f2ece0', 'ribbing', '#f2ece0') });
export const ZARA = person({ name: 'ZARA', role: 'faux fur + funnel neck', skin: 'deep', expr: 'cool', pose: idle,
  outfit: { base: ['#e9dccb', 'chunky'], neck: 'funnel', neckCol: '#e9dccb', layer: { kind: 'open', col: '#6a4630', fab: 'fauxfur', long: 0.66 } },
  hair: ['braids', '#1b1416', { len: 1.2, cuff: '#e2b545' }], glasses: GLASSES.oversized('#1b1517'), bag: ['mini', '#e9dccb'] });
export const ARJUN = person({ name: 'ARJUN', role: 'Fair Isle, earmuffs', skin: 'brown', expr: 'love', pose: holdR,
  outfit: { base: ['#24406b', 'fairisle', '#f2ece0'], neck: 'crew' },
  hair: ['crop', '#1b1416'], hat: HATS.earmuffs('#e5473b'), prop: PROPS.cocoa(1) });
export const CLARA = person({ name: 'CLARA', role: 'bouclé coat, pixie', skin: 'light', expr: 'smug', pose: idle,
  outfit: { base: ['#2a2226', 'velvet'], neck: 'turtle', neckCol: '#2a2226', layer: { kind: 'closed', col: '#efe6d6', fab: 'boucle', zip: false, buttons: true, long: 0.6 } },
  hair: ['pixie', '#e2c27a'], bag: ['mini', '#1b1517'] });
export const MALIK = person({ name: 'MALIK', role: 'sherpa trucker, trapper', skin: 'deep', expr: 'determined', pose: idle,
  outfit: { base: ['#3a3f4a', 'waffle'], neck: 'crew', layer: { kind: 'open', col: '#a8693c', fab: 'suede', collar: '#efe3cf', pocket: true } },
  hair: ['buzz', '#1b1416'], hat: HATS.trapper('#2f4a3a', '#efe3cf') });
export const INGRID = person({ name: 'INGRID', role: 'herringbone + tartan scarf', skin: 'porcelain', expr: 'neutral', pose: idle,
  outfit: { base: ['#8a8378', 'herringbone'], layer: { kind: 'closed', col: '#8a8378', fab: 'herringbone', zip: false, buttons: true, long: 0.66 }, scarf: ['#b8333a', 'tartan', '#1f3f6b'] },
  hair: ['ponytail', '#e2c27a', { tie: '#b8333a' }], hat: HATS.beret('#1b1517') });
export const TEO = person({ name: 'TEO', role: 'velvet blazer, gift', skin: 'warm', expr: 'laugh', pose: hug,
  outfit: { base: ['#f2ece0', 'chunky'], neck: 'turtle', neckCol: '#f2ece0', layer: { kind: 'open', col: '#1f5a43', fab: 'velvet', lapel: true } },
  hair: ['mullet', '#3a2420'], prop: (h, W) => PROPS.gift(1, '#c7323a')({ 1: [(h[-1][0] + h[1][0]) / 2, (h[-1][1] + h[1][1]) / 2 + W * 0.06] }, W) });
export const WINTER = [YUKI, ZARA, ARJUN, CLARA, MALIK, INGRID, TEO];
