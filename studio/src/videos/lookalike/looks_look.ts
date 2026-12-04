// Model sheet for "Born Alike": one outfit + one face seed per person (user rule: keep characters consistent).
// Rosa and Raj share the SAME face seed (they look alike from day one); young and old versions keep it.
import { Outfit, SKIN } from "./toon";

export const SEED = { couple: 5, j1: 2, j2: 7, j3: 3 } as const;
/** today: matching lavender knits, round glasses, white hair */
export const ROSA_OLD: Outfit = { jacket: "#a98ad9", pants: "#4a4f6e", boots: "#3a2418", hat: "bob", hair: "#e9e4ee", glasses: true, buttons: "#f4f1ea", skin: SKIN };
export const RAJ_OLD: Outfit = { jacket: "#a98ad9", pants: "#4a4f6e", boots: "#3a2418", hat: "hair", hair: "#e9e4ee", glasses: true, moustache: "#e9e4ee", skin: SKIN };
/** the wedding day: the same faces and glasses, dark hair, a white dress and a dark suit */
export const ROSA_YOUNG: Outfit = { jacket: "#fbfaf4", dress: "#fbfaf4", pants: "#fbfaf4", boots: "#f4f1ea", hat: "bob", hair: "#2a201a", glasses: true, skin: SKIN };
export const RAJ_YOUNG: Outfit = { jacket: "#2a2833", vest: "#3a3f4a", pants: "#2a2833", boots: "#1d1a22", hat: "hair", hair: "#2a201a", glasses: true, bowtie: "#a98ad9", skin: SKIN };
/** the judges in the lab */
export const JUDGE_O: Outfit[] = [
  { jacket: "#f4f4f0", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#6b3e26", glasses: true, skin: SKIN },
  { jacket: "#f4f4f0", pants: "#5a4a6a", boots: "#2a201a", hat: "bob", hair: "#c9763a", skin: SKIN },
  { jacket: "#f4f4f0", pants: "#2c3d6e", boots: "#2a201a", hat: "hair", hair: "#1f1a18", moustache: "#1f1a18", skin: SKIN },
];
/** the dog owners: a fluffy-haired owner (with a fluffy dog) and a tall lanky owner (with a lanky dog) */
export const FLUFFY_O: Outfit = { jacket: "#f3b23a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "bob", hair: "#f4e4c0", skin: SKIN };
export const LANKY_O: Outfit = { jacket: "#7d8494", pants: "#4a4f5c", boots: "#1d1a22", hat: "hair", hair: "#5a5f6e", moustache: "#5a5f6e", skin: SKIN };
