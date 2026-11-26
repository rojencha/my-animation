import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { VoiceShort, VOICE_FRAMES } from "./videos/voice/Voice";
import { AlarmShort, ALARM_FRAMES } from "./videos/alarm/Alarm";
import { MondayShort, MONDAY_FRAMES } from "./videos/monday/Monday";
import { StyleTestShort, STYLE_FRAMES } from "./videos/styletest/StyleTest";
import { BalloonShort, BALLOON_FRAMES } from "./videos/balloon/Balloon";
import { CringeShort, CRINGE_FRAMES } from "./videos/cringe/Cringe";

// Register new shorts next to BridgeShort (SKILL.md step 4).
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="VoiceShort" component={VoiceShort} durationInFrames={VOICE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="AlarmShort" component={AlarmShort} durationInFrames={ALARM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BalloonShort" component={BalloonShort} durationInFrames={BALLOON_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CringeShort" component={CringeShort} durationInFrames={CRINGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="StyleTestShort" component={StyleTestShort} durationInFrames={STYLE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MondayShort" component={MondayShort} durationInFrames={MONDAY_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
