// SPRING cast (SS26 street style): trench + gingham, colour-block windbreakers, 60s headscarves, patent leather, netted
// bags, pinstripe + sweater vests. House INK-PILL face for everyone; identity comes from hair, outfit and one signature.
import { POSES } from '../cast2d.js';
import { person, HATS, GLASSES, PROPS, BACK, props } from './wardrobe.js';
export const TITLE = 'SPRING CAST · SS26';
const idle = { lean: 2, step: 0.06, tilt: -3, arms: [[-1, [-0.14, 0.26], [-0.06, 0.5]], [1, [0.14, 0.26], [0.06, 0.5]]] };
const holdR = { ...idle, arms: [[-1, [-0.14, 0.26], [-0.06, 0.5]], [1, [0.2, 0.14], [0.22, -0.04]]] };
const holdL = { ...idle, arms: [[-1, [-0.2, 0.14], [-0.22, -0.04]], [1, [0.14, 0.26], [0.06, 0.5]]] };
const holdLR = { ...idle, arms: [[-1, [-0.2, 0.14], [-0.22, -0.04]], [1, [0.2, 0.14], [0.22, -0.04]]] };

export const AMARA = person({ name: 'AMARA', role: 'stone trench over gingham', skin: 'deep', expr: 'neutral', pose: holdL,
  outfit: { base: ['#f6f1e6', 'gingham', '#e86a8a'], neck: 'square', layer: { kind: 'open', col: '#d8c39a', fab: 'linen', lapel: true, long: 0.62, pocket: true }, belt: '#b89c6c' },
  hair: ['afro', '#1d1416'], prop: PROPS.umbrella(-1, '#e5473b') });
export const JUN = person({ name: 'JUN', role: 'colour-block windbreaker', skin: 'warm', expr: 'smug', pose: idle,
  outfit: { base: ['#2f5fd0', 'colorblock', '#f2d15a'], neck: 'zip', hem: '#1c2440' },
  hair: ['crop', '#1b1416'], hat: HATS.bucket('#9fc2a6', 'ripstop'), bag: ['sling', '#2a2e35'] });
export const ELENA = person({ name: 'ELENA', role: '60s headscarf + big shades', skin: 'light', expr: 'cool', pose: idle,
  outfit: { base: ['#f2e3c9', 'satin'], neck: 'v', layer: { kind: 'open', col: '#9ec7e8', fab: 'waffle' }, chain: '#e2b545' },
  hair: ['bob', '#8a5a34'], hat: HATS.headscarf('#f4c9d6', 'floral', '#e5677a'), glasses: GLASSES.oversized('#3a2420', 'rgba(90,40,30,0.82)'), bag: ['mini', '#e5473b'] });
export const MARCUS = person({ name: 'MARCUS', role: 'denim jacket over hoodie', skin: 'brown', expr: 'laugh', pose: holdR,
  outfit: { base: ['#b8bcc4', 'terry'], neck: 'hood', layer: { kind: 'open', col: '#5d82b8', fab: 'denim', pocket: true } },
  hair: ['twists', '#1b1416'], prop: PROPS.icedCoffee(1) });
export const FREYA = person({ name: 'FREYA', role: 'cherry patent + net bag', skin: 'porcelain', expr: 'neutral', pose: idle,
  outfit: { base: ['#c7323a', 'patent'], neck: 'collar', collarCol: '#a8242c', layer: { kind: 'closed', col: '#c7323a', fab: 'patent', zip: false, buttons: true, collar: '#a8242c' }, skirt: ['#1b1517', 'satin', null, 0.36] },
  hair: ['ponytail', '#d8a866', { tie: '#1b1517' }], bag: ['net', '#2f5fd0'] });
export const RAVI = person({ name: 'RAVI', role: 'pinstripe + sweater vest', skin: 'tan', expr: 'think', pose: idle,
  outfit: { base: ['#dfe8f4', 'pinstripe', '#4a6fb0'], neck: 'collar', collarCol: '#eef2f8', layer: { kind: 'vest', col: '#b7cf9a', fab: 'chunky' } },
  hair: ['sidepart', '#1d1416'], glasses: GLASSES.rect('#2a2420'), bag: ['tote', '#ece4d2', '#e86a8a'] });
export const SOFIA = person({ name: 'SOFIA', role: 'gingham dress, tulips', skin: 'tan', expr: 'love', pose: holdR,
  outfit: { base: ['#ece6f6', 'gingham', '#9a86d0'], neck: 'square', skirt: ['#ece6f6', 'gingham', '#9a86d0', 0.62] },
  hair: ['ponytail', '#3a2420', { tie: '#9a86d0' }], prop: PROPS.bouquet(1) });
export const ELI = person({ name: 'ELI', role: 'rain jacket + skateboard', skin: 'light', expr: 'determined', pose: idle,
  outfit: { base: ['#f2c230', 'ripstop'], neck: 'zip', layer: { kind: 'closed', col: '#f2c230', fab: 'ripstop' }, hem: '#e0a818' },
  hair: ['mullet', '#c9874a'], back: BACK.skateboard('#3b8f6e') });
export const SPRING = [AMARA, JUN, ELENA, MARCUS, FREYA, RAVI, SOFIA, ELI];
