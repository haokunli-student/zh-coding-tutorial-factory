import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { Backdrop } from "../components/Backdrop";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const CUE_NEXT = cueFrame(SCENES_AUDIO[5].words, "下一集", 250);

export const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const teaserOn = frame >= CUE_NEXT;
  const teaserPop = spring({
    frame: Math.max(0, frame - CUE_NEXT),
    fps,
    config: { damping: 15, stiffness: 170 },
  });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <Backdrop accent={COLORS.emerald} />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: 140,
          gap: 32,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [16, 0])}px)`,
        }}
      >
        <div
          style={{
            fontFamily: MONO_FAMILY,
            fontSize: 22,
            fontWeight: 800,
            color: COLORS.emerald,
            padding: "8px 22px",
            borderRadius: 999,
            background: "rgba(52,211,153,0.14)",
            border: `1.5px solid ${COLORS.emerald}66`,
            letterSpacing: 1.5,
          }}
        >
          PANDAS SERIES · EP.02 COMPLETED
        </div>

        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 56,
            fontWeight: 900,
            color: COLORS.text,
            textAlign: "center",
            lineHeight: 1.25,
          }}
        >
          索引对齐 · 多表合并 · 数据重塑 <span style={{ color: COLORS.emerald }}>全部打通</span>
        </div>

        {/* EP.03 Next Card */}
        <div
          style={{
            width: 1180,
            borderRadius: 28,
            padding: "36px 46px",
            background: teaserOn ? "rgba(11,17,32,0.96)" : "rgba(11,17,32,0.68)",
            border: `2px solid ${teaserOn ? COLORS.cyan : "rgba(148,163,184,0.22)"}`,
            boxShadow: teaserOn ? "0 24px 64px rgba(56,189,248,0.22)" : "0 16px 40px rgba(0,0,0,0.45)",
            transform: teaserOn ? `scale(${interpolate(teaserPop, [0, 1], [0.96, 1.0])})` : "scale(0.98)",
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span
              style={{
                fontFamily: MONO_FAMILY,
                fontSize: 21,
                fontWeight: 900,
                color: COLORS.amber,
                padding: "6px 16px",
                borderRadius: 10,
                background: "rgba(251,191,36,0.14)",
                border: "1.5px solid rgba(251,191,36,0.4)",
              }}
            >
              EP.03 NEXT ▸ 下集预告
            </span>
            <span style={{ fontFamily: FONT_FAMILY, fontSize: 20, fontWeight: 700, color: COLORS.muted }}>
              点赞收藏不迷路
            </span>
          </div>

          <div style={{ fontFamily: FONT_FAMILY, fontSize: 38, fontWeight: 900, color: COLORS.text, whiteSpace: "nowrap" }}>
            3. 分组运算核心（groupby：agg / transform / apply）
          </div>

          <div style={{ display: "flex", gap: 16 }}>
            {["Split-Apply-Combine", "agg / transform / apply", "rank / cut / qcut"].map((tag, i) => {
              const col = i === 0 ? COLORS.cyan : i === 1 ? COLORS.emerald : COLORS.violet;
              return (
                <div
                  key={tag}
                  style={{
                    fontFamily: MONO_FAMILY,
                    fontSize: 20,
                    fontWeight: 800,
                    color: col,
                    padding: "8px 18px",
                    borderRadius: 12,
                    background: `${col}18`,
                    border: `1.5px solid ${col}55`,
                  }}
                >
                  {tag}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
