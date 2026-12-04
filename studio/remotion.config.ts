import { Config } from "@remotion/cli/config";
// WebGL: "angle" on a desktop GPU, "swangle" (software) on a headless Linux box without one.
Config.setChromiumOpenGlRenderer((process.env.REMOTION_GL as "angle" | "swangle") ?? "angle");
Config.setVideoImageFormat("jpeg");
