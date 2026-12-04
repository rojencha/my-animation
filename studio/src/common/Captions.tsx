// Burned-in captions in the ref2 style (references/ref2/REPORT.md §6, measured on the reference at 30 fps):
// - centre of the text at 70.3 % of the frame height, horizontally centred, one line;
// - heavy rounded sans (Montserrat ExtraBold 800, OFL, bundled in public/fonts), white fill;
// - a black outline ~6 px at 1080x1920 outside the glyphs plus a short dark drop shadow down-right;
// - ascender height ~54 px at 1920 tall (font size 74 px); spoken case, punctuation kept;
// - hard swaps on each word onset (cues from scripts/captions.py), no pop or fade animation.
import React from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export type Cue = { t: string; s: number; e: number };

let fontReady: Promise<void> | null = null;
const loadFont = () =>
  (fontReady ??= (async () => {
    const face = new FontFace("CapFont", `url(${staticFile("fonts/montserrat-latin-800-normal.woff2")}) format("woff2")`, { weight: "800" });
    await face.load();
    (document.fonts as unknown as { add: (f: FontFace) => void }).add(face);
  })());

export const CAPTION_STYLE = { y: 0.703, size: 74, stroke: 12, shadow: [3, 5] as [number, number] };

export const Captions: React.FC<{ cues: Cue[]; y?: number; size?: number }> = ({ cues, y = CAPTION_STYLE.y, size = CAPTION_STYLE.size }) => {
  const [handle] = React.useState(() => delayRender("caption font"));
  React.useEffect(() => {
    loadFont().then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);
  const f = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const t = (f + 0.5) / fps;
  const c = cues.find((q) => t >= q.s && t < q.e);
  if (!c) return null;
  const k = height / 1920, fs = size * k;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute", left: 0, right: 0, top: y * height - fs * 0.62,
          textAlign: "center", whiteSpace: "nowrap",
          fontFamily: "CapFont, 'Arial Black', Arial, sans-serif", fontWeight: 800, fontSize: fs, lineHeight: 1.2,
          letterSpacing: -0.6 * k, color: "#ffffff",
          WebkitTextStroke: `${CAPTION_STYLE.stroke * k}px #000000`, paintOrder: "stroke fill",
          filter: `drop-shadow(${CAPTION_STYLE.shadow[0] * k}px ${CAPTION_STYLE.shadow[1] * k}px 0 rgba(0,0,0,0.55))`,
        }}
      >
        {c.t}
      </div>
    </AbsoluteFill>
  );
};
