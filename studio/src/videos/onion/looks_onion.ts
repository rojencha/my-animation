// Model sheet for "Onion Attack": one cook, one outfit, one face seed (user rule: keep characters consistent).
import { Outfit, SKIN } from "./toon";

export const SEED = { cook: 4 } as const;
/** the cook: coral top, white apron, chef's toque */
export const COOK_O: Outfit = { jacket: "#e2603a", pants: "#2c3d6e", boots: "#3a2418", hat: "toque", apron: "#f4f1ea", buttons: "#f4f1ea", skin: SKIN };
/** the onion villain's colours (fxonion.drawOnion) */
export const ONION_SKIN = "#d0904e", ONION_STRIPE = "#b06e36", ONION_ROOT = "#e9d9b4";
/** the two chemicals: the enzyme (purple) and the sulfur compound (yellow); the gas they make (green-yellow) */
export const ENZYME = "#a07ad9", SULFUR = "#f3cf3a", GAS = "#b8d65a";
