// Model sheet for "The Slow Line": one outfit + one face seed per person (user rule: keep characters consistent).
import { Outfit, SKIN } from "./toon";

export const SEED = { nina: 3, erlang: 6 } as const;
/** Nina: mustard coat, red beanie (nightcap hat), dark hair under it, a shopping basket feel (orange) */
export const NINA_O: Outfit = { jacket: "#f3a83a", pants: "#2c3d6e", boots: "#3a2418", hat: "bob", hair: "#d0703a", headband: "#e2453c", buttons: "#f4f1ea", skin: SKIN };
export const MINI_O: Outfit = { jacket: "#f3a83a", vest: "#c9862a", pants: "#c9862a", boots: "#3a2418", hat: "cap", cap: "#f3c43a", skin: SKIN, build: "kid" };
/** shoppers (each keeps its outfit as it moves through a lane) */
export const SHOPPERS_O: Outfit[] = [
  { jacket: "#3f6fb5", pants: "#2c2f3a", boots: "#f4f1ea", hat: "hair", hair: "#1f1a18", skin: SKIN },
  { jacket: "#7fbf4a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#2f6fb0", skin: SKIN },
  { jacket: "#c25a7a", pants: "#3b3f52", boots: "#3a2418", hat: "bob", hair: "#a0522d", skin: SKIN },
  { jacket: "#8a6a9a", pants: "#2c2f3a", boots: "#f4f1ea", hat: "hair", hair: "#e0b04a", glasses: true, skin: SKIN },
  { jacket: "#e9e4d6", pants: "#2c3d6e", boots: "#2a201a", hat: "bowler", cap: "#4a3a2a", moustache: "#d4d4dc", build: "stout", skin: SKIN },
  { jacket: "#3fa49c", pants: "#2c2f3a", boots: "#f4f1ea", hat: "bob", hair: "#1d1a22", skin: SKIN },
  { jacket: "#e2603a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: "#6b3e26", moustache: "#6b3e26", skin: SKIN },
  { jacket: "#5a7a3a", pants: "#4a4038", boots: "#3a2418", hat: "cap", cap: "#e2453c", skin: SKIN },
];
/** the coin counter at the front of Nina's lane in the hook */
export const COINS_O: Outfit = { jacket: "#b5864e", pants: "#5a4a3a", boots: "#2a201a", hat: "bonnet", skin: SKIN, dress: "#b5864e" };
/** 1909: two switchboard operators and Erlang (high collar, dark suit, moustache, glasses) */
export const OP_O: Outfit[] = [
  { jacket: "#f4f1ea", pants: "#2a2833", boots: "#1d1a22", hat: "bob", hair: "#5a3b2a", dress: "#2a2833", skin: SKIN },
  { jacket: "#e9e4d6", pants: "#3a2a4a", boots: "#1d1a22", hat: "bob", hair: "#1d1a22", dress: "#3a2a4a", skin: SKIN },
];
export const ERLANG_O: Outfit = { jacket: "#2f3440", vest: "#4a4f5c", pants: "#2f3440", boots: "#1d1a22", hat: "hair", hair: "#7d746c", moustache: "#7d746c", glasses: true, bowtie: "#1d1a22", skin: SKIN };
