// Model sheet for "Left on Seen": one outfit + one face seed per person (user rule: keep characters consistent).
import { Outfit, SKIN } from "./toon";

export const SEED = { priya: 6, vola: 2, volb: 5 } as const;
/** Priya: lilac pyjama top, long dark bob, gold buttons */
export const PRIYA_O: Outfit = { jacket: "#a98ad9", pants: "#5a4a8a", boots: "#f4f1ea", hat: "bob", hair: "#1d1a22", buttons: "#f3c43a", skin: SKIN };
/** Mini-Priya, the operator inside her head: the same face under a yellow hard hat */
export const MINI_O: Outfit = { jacket: "#a98ad9", vest: "#5a4a8a", pants: "#5a4a8a", boots: "#3a2418", hat: "cap", cap: "#f3c43a", skin: SKIN, build: "kid" };
/** lab volunteers (electrode headbands) and the scientist */
export const VOLA_O: Outfit = { jacket: "#7fbf4a", pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: "#6b3e26", headband: "#3a3f4a", skin: SKIN };
export const VOLB_O: Outfit = { jacket: "#f3b23a", pants: "#3b3f52", boots: "#f4f1ea", hat: "bob", hair: "#a0522d", headband: "#3a3f4a", skin: SKIN };
/** the ball game: two throwers, a third player, and the one left out */
export const PLAYERS_O: Outfit[] = [
  { jacket: "#e2453c", pants: "#2c3d6e", boots: "#f4f1ea", hat: "cap", cap: "#2c3d6e", skin: SKIN },
  { jacket: "#3f6fb5", pants: "#2c2f3a", boots: "#f4f1ea", hat: "hair", hair: "#1f1a18", skin: SKIN },
  { jacket: "#f3b23a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "bob", hair: "#c9763a", skin: SKIN },
];
export const LEFTOUT_O: Outfit = { jacket: "#3fa49c", pants: "#2c3d6e", boots: "#f4f1ea", hat: "hair", hair: "#e0b04a", skin: SKIN };
/** the despised group: the same throwers turned into cartoon villains (black capes, top hats, twirly moustaches) */
export const VILLAIN_O: Outfit[] = PLAYERS_O.map((o, i) => ({ ...o, jacket: ["#2a2833", "#3a2a4a", "#2f2a3a"][i], pants: "#1d1a22", hat: "tophat", moustache: "#1d1a22", buttons: "#c9a24a" }));
