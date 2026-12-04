import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { VoiceShort, VOICE_FRAMES } from "./videos/voice/Voice";
import { AlarmShort, ALARM_FRAMES } from "./videos/alarm/Alarm";
import { MondayShort, MONDAY_FRAMES } from "./videos/monday/Monday";
import { StyleTestShort, STYLE_FRAMES } from "./videos/styletest/StyleTest";
import { BalloonShort, BALLOON_FRAMES } from "./videos/balloon/Balloon";
import { CringeShort, CRINGE_FRAMES } from "./videos/cringe/Cringe";
import { YawnShort, YAWN_FRAMES } from "./videos/yawn/Yawn";
import { OnionShort, ONION_FRAMES } from "./videos/onion/Onion";
import { SeenShort, SEEN_FRAMES } from "./videos/seen/Seen";
import { TickleShort, TICKLE_FRAMES } from "./videos/tickle/Tickle";
import { QueueShort, QUEUE_FRAMES } from "./videos/queue/Queue";
import { HandsShort, HANDS_FRAMES } from "./videos/hands/Hands";
import { LookalikeShort, LOOKALIKE_FRAMES } from "./videos/lookalike/Lookalike";
import { FirstNightShort, FIRSTNIGHT_FRAMES } from "./videos/firstnight/FirstNight";
import { BirdTestShort, BIRDTEST_FRAMES } from "./videos/birdtest/BirdTest";
import { HugShort, HUG_FRAMES } from "./videos/hug/Hug";

// Register new shorts next to BridgeShort (SKILL.md step 4).
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="VoiceShort" component={VoiceShort} durationInFrames={VOICE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="AlarmShort" component={AlarmShort} durationInFrames={ALARM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CringeShort" component={CringeShort} durationInFrames={CRINGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="YawnShort" component={YawnShort} durationInFrames={YAWN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="OnionShort" component={OnionShort} durationInFrames={ONION_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SeenShort" component={SeenShort} durationInFrames={SEEN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TickleShort" component={TickleShort} durationInFrames={TICKLE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="QueueShort" component={QueueShort} durationInFrames={QUEUE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="HandsShort" component={HandsShort} durationInFrames={HANDS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LookalikeShort" component={LookalikeShort} durationInFrames={LOOKALIKE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FirstNightShort" component={FirstNightShort} durationInFrames={FIRSTNIGHT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BirdTestShort" component={BirdTestShort} durationInFrames={BIRDTEST_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="HugShort" component={HugShort} durationInFrames={HUG_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BalloonShort" component={BalloonShort} durationInFrames={BALLOON_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="StyleTestShort" component={StyleTestShort} durationInFrames={STYLE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MondayShort" component={MondayShort} durationInFrames={MONDAY_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
