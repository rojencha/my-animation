// Model sheet for "Tickle Robot": one outfit + one face seed per person (user rule: keep characters consistent).
import { Outfit, SKIN } from "./toon";

export const SEED = { leo: 4, mia: 1, vol: 6, sci: 2 } as const;
/** Leo: green hoodie, brown hair */
export const LEO_O: Outfit = { jacket: "#5fae5a", pants: "#2c3d6e", boots: "#f4f1ea", hat: "hair", hair: "#6b3e26", skin: SKIN };
/** Mini-Leo, the operator in his head: the same face under a yellow hard hat */
export const MINI_O: Outfit = { jacket: "#5fae5a", vest: "#3f7a3a", pants: "#3f7a3a", boots: "#3a2418", hat: "cap", cap: "#f3c43a", skin: SKIN, build: "kid" };
/** Mia, his little sister: pink top, black bob with a yellow headband (kid build) */
export const MIA_O: Outfit = { jacket: "#f07aa8", pants: "#3b5b9a", boots: "#f4f1ea", hat: "bob", hair: "#1d1a22", headband: "#f3c43a", build: "kid", skin: SKIN };
/** the volunteer and the scientist */
export const VOL_O: Outfit = { jacket: "#3f6fb5", pants: "#2c2f3a", boots: "#f4f1ea", hat: "hair", hair: "#1f1a18", moustache: "#1f1a18", skin: SKIN };
export const SCI_O: Outfit = { jacket: "#f4f4f0", pants: "#5a4a6a", boots: "#2a201a", hat: "bob", hair: "#c9763a", glasses: true, skin: SKIN };
