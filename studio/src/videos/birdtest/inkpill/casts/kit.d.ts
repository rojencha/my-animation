/* eslint-disable @typescript-eslint/no-explicit-any */
export const g: CanvasRenderingContext2D;
export const HAIR: string, GREY: string;
export const line: (pts: [number, number][], w: number, col?: string) => void;
export const fillInk: (fn: () => void, col: string, w: number) => void;
export const circle: (x: number, y: number, r: number, col: string, w?: number) => void;
export const cap: (cx: number, hy: number, W: number, H: number, col: string, front: number, side?: number) => void;
