import React from "react";
import { Composition, Still } from "remotion";
import { SCENES_AUDIO, VIDEO_FPS } from "./captionsData";
import { Cover3x4 } from "./Cover3x4";
import { MainVideo } from "./MainVideo";

const TOTAL_FRAMES = SCENES_AUDIO.reduce((acc, s) => acc + s.durationFrames, 0);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVideo"
        component={MainVideo}
        durationInFrames={TOTAL_FRAMES}
        fps={VIDEO_FPS}
        width={1920}
        height={1080}
      />
      <Still
        id="Cover3x4"
        component={Cover3x4}
        width={1080}
        height={1440}
      />
    </>
  );
};
