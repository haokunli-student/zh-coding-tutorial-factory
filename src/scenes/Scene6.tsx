import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { Backdrop } from "../components/Backdrop";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const CUE_NEXT = cueFrame(SCENES_AUDIO[5].words, "下一集", 270);

export const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const teaserOn = frame >= CUE_NEXT;
  const teaserPop = spring({ frame: Math.max(0, frame - CUE_NEXT), fps, config: { damping: 15, stiffness: 170 } });
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <Backdrop accent={COLORS.emerald} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: 140, gap: 32, opacity: enter, transform: `translateY(${interpolate(enter, [0, 1], [16, 0])}px)` }}>
        <div style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 800, color: COLORS.emerald, padding: "8px 22px", borderRadius: 999, background: "rgba(52,211,153,0.14)", border: `1.5px solid ${COLORS.emerald}66`, letterSpacing: 1.5 }}>
          MULTI-FACTOR · EP.03 COMPLETED
        </div>
        <div style={{ fontFamily: FONT_FAMILY, fontSize: 54, fontWeight: 900, color: COLORS.text, textAlign: "center", lineHeight: 1.25, maxWidth: 1400 }}>
          严格滞后与漂移换手率 · 全打通
        </div>
        <div style={{ opacity: teaserOn ? 1 : 0, transform: `scale(${interpolate(teaserPop, [0, 1], [0.94, 1])})`, borderRadius: 22, background: COLORS.card, border: `2px solid ${COLORS.cyan}`, padding: "26px 44px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div style={{ fontFamily: MONO_FAMILY, fontSize: 20, fontWeight: 900, color: COLORS.cyan }}>NEXT EPISODE</div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 36, fontWeight: 900, color: COLORS.text }}>EP.04 波动率目标缩放的双刃剑｜收官</div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 21, fontWeight: 700, color: COLORS.muted }}>Vol-Targeting 如何稳住风险预算，又为何在 10-20 bps 下埋下成本陷阱？</div>
        </div>
      </div>
    </div>
  );
};
