// Model sheet for "Lending a Hand": one outfit + one face seed per person (user rule: keep characters consistent).
import { Outfit, SKIN } from "./toon";

export const SEED = { maya: 1, husb: 4, tech: 6 } as const;
/** Maya: coral cardigan, black bob with a teal headband */
export const MAYA_O: Outfit = { jacket: "#f07a6a", pants: "#2c3d6e", boots: "#f4f1ea", hat: "bob", hair: "#1d1a22", headband: "#3fa49c", buttons: "#f4f1ea", skin: SKIN };
/** her husband: navy sweater, brown hair, short beard-moustache */
export const HUSB_O: Outfit = { jacket: "#2f4f8a", pants: "#4a4038", boots: "#3a2418", hat: "hair", hair: "#6b3e26", moustache: "#6b3e26", skin: SKIN };
/** the sleepy lab tech (the stranger's hand): white coat, cap */
export const TECH_O: Outfit = { jacket: "#f4f4f0", pants: "#5a5f6e", boots: "#2a201a", hat: "cap", cap: "#9aa6b5", glasses: true, skin: SKIN };
/** the dentist (quick cut) */
export const DENT_O: Outfit = { jacket: "#7fd4c9", vest: "#5fb3a9", pants: "#5fb3a9", boots: "#f4f1ea", hat: "cap", cap: "#7fd4c9", skin: SKIN };
