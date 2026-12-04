// One model sheet for the recurring cast, shared by the 3D cards (cast.ts) and the memory photo (fxcringe.ts), so a
// character is drawn from the same outfit and the same head/face seed everywhere (user note: keep characters consistent).
import { Outfit, SKIN } from "./toon";

/** head-shape + face-quirk seed per PERSON (not per outfit): adult and teen Dev share one face, so does the waiter */
export const SEED = { dev: 2, waiter: 5, mum: 7, dad: 3 } as const;
const DEV_HAIR = "#2a201a";
/** Dev, 25, at 2 a.m.: blue pyjamas */
export const DEV_PJ: Outfit = { jacket: "#5b7fd6", pants: "#3f5aa6", boots: "#f4f1ea", hat: "hair", hair: DEV_HAIR, buttons: "#f4f1ea", skin: SKIN };
/** Dev, 14: the yellow hoodie (same hair, same face) */
export const DEV_TEEN: Outfit = { jacket: "#f3b23a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: DEV_HAIR, build: "kid", skin: SKIN };
export const MUM_O: Outfit = { jacket: "#c25a7a", pants: "#3b3f52", boots: "#3a2418", hat: "bob", hair: "#6b3e26", skin: SKIN };
/** Dad: green sweater + greying hair, so he never reads as grown-up Dev (blue, dark hair) */
export const DAD_O: Outfit = { jacket: "#4f8a5b", pants: "#4a4038", boots: "#3a2418", hat: "hair", hair: "#7d746c", moustache: "#5a4a3c", glasses: true, build: "stout", skin: SKIN };
const WALRUS = "#3a2418", TIE = "#d23b3b";
/** the waiter: tall, bald, walrus moustache, red bow tie, dark vest */
export const WAITER_O: Outfit = { jacket: "#fbfaf4", vest: "#2a2833", pants: "#2a2833", boots: "#1d1a22", hat: null, walrus: WALRUS, bowtie: TIE, buttons: "#d9b04a", skin: SKIN };
/** the same waiter off shift: coat + bowler over the same face and moustache, the bow tie still on */
export const WAITER_COAT: Outfit = { jacket: "#6e4a30", pants: "#2a2833", boots: "#1d1a22", hat: "bowler", cap: "#3a2a20", walrus: WALRUS, bowtie: TIE, buttons: "#3a2418", skin: SKIN };
