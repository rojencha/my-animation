// One model sheet for "Catching": every recurring person has ONE outfit + ONE head/face seed, used by every card and every
// insert (user rule: keep characters consistent). Colours are distinct per person so nobody reads as somebody else.
import { Outfit, SKIN } from "./toon";

/** head-shape + face-quirk seed per PERSON (Mini-Sam inside the head shares Sam's face) */
export const SEED = { sam: 3, man: 6, woman: 1, cond: 5, reader: 7, mum: 2, dad: 4 } as const;
/** Sam: teal coat with a red scarf (bow at the collar), brown hair */
export const SAM_O: Outfit = { jacket: "#3fa49c", pants: "#2c3d6e", boots: "#3a2418", hat: "hair", hair: "#6b3e26", bowtie: "#e2453c", buttons: "#f4f1ea", skin: SKIN };
/** Mini-Sam, the engineer in Sam's head: the same face under a yellow hard hat, blue overalls */
export const MINI_O: Outfit = { jacket: "#3f6fb5", vest: "#2f5a9a", pants: "#2f5a9a", boots: "#3a2418", hat: "cap", cap: "#f3c43a", bowtie: "#e2453c", skin: SKIN, build: "kid" };
/** the man across: grey suit, blue bow tie, glasses, moustache */
export const MAN_O: Outfit = { jacket: "#7d8494", vest: "#4a4f5c", pants: "#4a4f5c", boots: "#1d1a22", hat: "hair", hair: "#2a201a", moustache: "#2a201a", glasses: true, bowtie: "#3f6fb5", build: "stout", skin: SKIN };
/** the woman beside Sam: plum coat, black bob */
export const WOMAN_O: Outfit = { jacket: "#8a4a8a", pants: "#2c2f3a", boots: "#2a201a", hat: "bob", hair: "#1d1a22", buttons: "#f3b23a", skin: SKIN };
/** the conductor: navy uniform, peaked cap with a star, walrus moustache, gold buttons */
export const COND_O: Outfit = { jacket: "#24305a", pants: "#24305a", boots: "#1d1a22", hat: "cap", cap: "#1d2747", star: "#f3c43a", walrus: "#7d746c", buttons: "#f3c43a", skin: SKIN };
/** the reader opposite (hook): an old man in a bowler with a newspaper */
export const READER_O: Outfit = { jacket: "#b5864e", pants: "#5a4a3a", boots: "#2a201a", hat: "bowler", cap: "#4a3a2a", moustache: "#d4d4dc", skin: SKIN };
/** other riders */
export const RIDER_O: Outfit[] = [
  { jacket: "#f3b23a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", skin: SKIN },
  { jacket: "#c25a7a", pants: "#3b3f52", boots: "#3a2418", hat: "bob", hair: "#d4d4dc", glasses: true, skin: SKIN },
  { jacket: "#7fbf4a", pants: "#2c2f3a", boots: "#f4f1ea", hat: "hair", hair: "#e0b04a", skin: SKIN },
  { jacket: "#e9e4d6", pants: "#2c3d6e", boots: "#2a201a", hat: "hair", hair: "#1f1a18", headband: "#3fa49c", skin: SKIN },
];
/** Sam's family and friends (park rings) */
export const MUM_O: Outfit = { jacket: "#e07a3a", pants: "#3b3f52", boots: "#3a2418", hat: "bob", hair: "#6b3e26", skin: SKIN };
export const DAD_O: Outfit = { jacket: "#5a7a3a", pants: "#4a4038", boots: "#3a2418", hat: "hair", hair: "#7d746c", moustache: "#5a4a3c", glasses: true, build: "stout", skin: SKIN };
export const FRIENDS_O: Outfit[] = [
  { jacket: "#f3b23a", pants: "#2c3d6e", boots: "#f4f1ea", hat: "cap", cap: "#3f6fb5", skin: SKIN },
  { jacket: "#c25a7a", pants: "#2c2f3a", boots: "#f4f1ea", hat: "bob", hair: "#a0522d", skin: SKIN },
  { jacket: "#7fbf4a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: "#1f1a18", glasses: true, skin: SKIN },
];
export const STRANGERS_O: Outfit[] = [
  { jacket: "#8f97a8", pants: "#3b3f52", boots: "#2a201a", hat: "bowler", cap: "#3a3f4a", skin: SKIN },
  { jacket: "#a8a08a", pants: "#4a4f5c", boots: "#2a201a", hat: "hair", hair: "#5a3b2a", skin: SKIN },
  { jacket: "#6e7f8a", pants: "#2c2f3a", boots: "#2a201a", hat: "cap", cap: "#5a5f6e", skin: SKIN },
  { jacket: "#9a8aa0", pants: "#3b3f52", boots: "#2a201a", hat: "bob", hair: "#2a201a", skin: SKIN },
];
/** outdoor extras: winter coats + bobble hats, desert shirts + caps; paratroopers; sprinters */
export const WINTER_O: Outfit[] = [
  { jacket: "#c0353a", pants: "#2c3d6e", boots: "#3a2418", hat: "nightcap", nightcap: "#f3b23a", skin: SKIN },
  { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#3a2418", hat: "nightcap", nightcap: "#e2453c", glasses: true, skin: SKIN },
  { jacket: "#5a7a3a", pants: "#2c2f3a", boots: "#3a2418", hat: "nightcap", nightcap: "#f4f1ea", moustache: "#3a2418", build: "stout", skin: SKIN },
];
export const DESERT_O: Outfit[] = [
  { jacket: "#f4f1ea", pants: "#c9a26b", boots: "#5a3b2a", hat: "cap", cap: "#e2453c", skin: SKIN },
  { jacket: "#f3d27a", pants: "#7a5a3a", boots: "#5a3b2a", hat: "hair", hair: "#2a201a", moustache: "#2a201a", skin: SKIN },
  { jacket: "#9fd0c9", pants: "#c9a26b", boots: "#5a3b2a", hat: "bob", hair: "#a0522d", skin: SKIN },
];
export const JUMP_O: Outfit = { jacket: "#6e7a4a", vest: "#4a5236", pants: "#5a6640", boots: "#2a201a", hat: "cap", cap: "#4a5236", buckle: "#2a2833", skin: SKIN };
export const SPRINT_O: Outfit[] = [
  { jacket: "#e2453c", pants: "#1d2747", boots: "#f4f1ea", hat: "band", headband: "#f4f1ea", skin: SKIN },
  { jacket: "#3f6fb5", pants: "#1d2747", boots: "#f4f1ea", hat: "hair", hair: "#1f1a18", headband: "#f3b23a", skin: SKIN },
  { jacket: "#f3b23a", pants: "#1d2747", boots: "#f4f1ea", hat: "hair", hair: "#e0b04a", skin: SKIN },
];
/** the nursery: the teacher and the little ones (kid build) */
export const TEACH_O: Outfit = { jacket: "#7fbf4a", pants: "#3b3f52", boots: "#3a2418", hat: "bob", hair: "#c9763a", glasses: true, skin: SKIN };
export const TOTS_O: Outfit[] = ["#f3b23a", "#e2453c", "#3f6fb5", "#c25a7a"].map((c, i) => ({ jacket: c, pants: "#3b5b9a", boots: "#f4f1ea", hat: i % 2 ? "bob" : "hair", hair: ["#6b3e26", "#1f1a18", "#e0b04a", "#a0522d"][i], build: "kid" as const, skin: SKIN }));
/** the ultrasound room: the mother-to-be and the sonographer */
export const MOTHER_O: Outfit = { jacket: "#f08a6a", pants: "#3b3f52", boots: "#3a2418", hat: "bob", hair: "#2a201a", skin: SKIN };
export const SONO_O: Outfit = { jacket: "#3fa49c", vest: "#2f8a86", pants: "#2f8a86", boots: "#f4f1ea", hat: "cap", cap: "#3fa49c", skin: SKIN };
