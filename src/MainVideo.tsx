import React from "react";
import { AbsoluteFill, Audio, Loop, Sequence, staticFile } from "remotion";
import { SCENES_AUDIO, SERIES_LABEL } from "./captionsData";
import { ColorGrade } from "./components/ColorGrade";
import { KineticCaptions } from "./components/KineticCaptions";
import { Scene1SeriesDataFrame } from "./scenes/Scene1SeriesDataFrame";
import { Scene2LocVsIloc } from "./scenes/Scene2LocVsIloc";
import { Scene3FilterSort } from "./scenes/Scene3FilterSort";
import { Scene4SettingWithCopy } from "./scenes/Scene4SettingWithCopy";
import { Scene5CheatSheet } from "./scenes/Scene5CheatSheet";
import { Scene6OutroTeaser } from "./scenes/Scene6OutroTeaser";
import { COLORS, FONT_FAMILY, MONO_FAMILY, useNotoFont } from "./theme";
import { cueFrame } from "./utils/cue";

const SCENE_COMPONENTS = [
  Scene1SeriesDataFrame,
  Scene2LocVsIloc,
  Scene3FilterSort,
  Scene4SettingWithCopy,
  Scene5CheatSheet,
  Scene6OutroTeaser,
];

export const MainVideo: React.FC = () => {
  useNotoFont();

  let offset = 0;
  const segments = SCENES_AUDIO.map((sc, idx) => {
    const start = offset;
    offset += sc.durationFrames;
    return { ...sc, start, Component: SCENE_COMPONENTS[idx] };
  });

  const warningCue = SCENES_AUDIO[3]
    ? cueFrame(SCENES_AUDIO[3].words, "SettingWithCopyWarning", 119)
    : 119;
  const sheetCue = SCENES_AUDIO[4]
    ? cueFrame(SCENES_AUDIO[4].words, "看表", 91)
    : 91;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg, fontFamily: FONT_FAMILY }}>
      {/* Seamless 16s (480 frames @ 30fps) 4-chord musical BGM loop */}
      <Loop durationInFrames={480}>
        <Audio src={staticFile("audio/bgm.wav")} volume={0.34} />
      </Loop>

      {/* Scenes + Voiceover + Subtle SFX */}
      {segments.map(({ id, start, durationFrames, audioFile, Component }, idx) => (
        <Sequence key={id} from={start} durationInFrames={durationFrames}>
          <Component />
          <Audio src={staticFile(audioFile)} volume={1.0} />
          {idx > 0 && <Audio src={staticFile("audio/whoosh.wav")} volume={0.22} />}
          {idx === 0 && (
            <Sequence from={0} durationInFrames={45}>
              <Audio src={staticFile("audio/shimmer.wav")} volume={0.2} />
            </Sequence>
          )}
          {idx === 3 && (
            <Sequence from={warningCue} durationInFrames={40}>
              <Audio src={staticFile("audio/hit.wav")} volume={0.24} />
            </Sequence>
          )}
          {idx === 4 && (
            <Sequence from={sheetCue} durationInFrames={30}>
              <Audio src={staticFile("audio/pop.wav")} volume={0.2} />
            </Sequence>
          )}
        </Sequence>
      ))}

      {/* Subtle Color Grade BELOW captions & top pill */}
      <ColorGrade />

      {/* Top-left Persistent Series Pill */}
      <div
        style={{
          position: "absolute",
          top: 30,
          left: 72,
          zIndex: 80,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "8px 18px",
          borderRadius: 999,
          background: "rgba(6, 11, 22, 0.78)",
          border: "1px solid rgba(148, 163, 184, 0.28)",
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: COLORS.emerald,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontFamily: MONO_FAMILY,
            fontSize: 18,
            fontWeight: 800,
            color: COLORS.text,
            letterSpacing: 1,
          }}
        >
          {SERIES_LABEL}
        </span>
      </div>

      {/* Kinetic WordBoundary Captions ABOVE ColorGrade */}
      {segments.map(({ id, start, durationFrames, words }) => (
        <Sequence key={`cap-${id}`} from={start} durationInFrames={durationFrames}>
          <KineticCaptions words={words} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
