/* eslint-disable @typescript-eslint/no-explicit-any */
export type Preset = Record<string, any>;
export const useCtx: (c: CanvasRenderingContext2D) => void;
export const reseed: (s?: number) => void;
export const figure: (cx: number, soleY: number, W: number, o: Preset) => void;
export const FACES: Record<string, any>;
export const INK: string;
export const TAU: number;
export const ctx: () => CanvasRenderingContext2D;
export const rnd: () => number;
export const ink: (w: number) => void;
export const eggPath: (cx: number, cy: number, w: number, h: number) => void;
export const headFill: (cx: number, cy: number, w: number, h: number, skin?: string) => void;
export const face: (cx: number, cy: number, w: number, h: number, expr: string, o?: Preset) => void;
export const outlineHeavy: (fn: () => void, W: number, k?: number) => void;
export const formShade: (x0: number, y0: number, w: number, h: number, k?: number, top?: number) => void;
export const glossHair: (cx: number, cy: number, w: number, h: number, col: string, clip?: boolean) => void;
export const skinHex: (k: string) => string;
