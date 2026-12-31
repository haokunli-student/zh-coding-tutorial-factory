import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[4].words;

const CARDS = [
  {
    num: "01",
    title: "时间索引与移位",
    code: "to_datetime · shift / diff / pct_change · resample",
    desc: "DatetimeIndex 为底座，一行代码完成错位差分与降频重采样",
    cue: cueFrame(WORDS, "时间索引", 55),
    color: COLORS.cyan,
  },
  {
    num: "02",
    title: "三类窗口计算",
    code: "rolling(min_periods) · expanding() · ewm()",
    desc: "固定滑窗看近期 · 扩展窗看累积 · 指数加权看最新趋势",
    cue: cueFrame(WORDS, "三类窗口", 250),
    color: COLORS.amber,
  },
  {
    num: "03",
    title: "缺失值四步全流程",
    code: "isna → dropna(subset) → ffill(limit) → interpolate",
    desc: "覆盖 NaN / NaT：精准检测、按关键列删、限次沿用与平滑插值",
    cue: cueFrame(WORDS, "缺失值全流程", 470),
    color: COLORS.emerald,
  },
  {
    num: "04",
    title: "统计细节与防泄露",
    code: "skipna=True · std(ddof=1) · 严禁时序 bfill",
    desc: "对齐 NumPy 须传 ddof=0 · 预测建模严防未来函数泄露",
    cue: cueFrame(WORDS, "统计细节", 720),
    color: COLORS.crimson,
  },
];

export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <SceneLayout
      accent={COLORS.amber}
      badge="CHEAT SHEET"
      title="EP.04 一张图速查卡"
      subtitle="时间移位、三类窗口、缺失值清洗与统计防坑，写前扫一眼"
      contentTop={218}
      contentBottom={212}
    >
      {/* 2x2 Grid */}
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "1fr 1fr",
          gap: 22,
        }}
      >
        {CARDS.map((card, i) => {
          const active = frame >= card.cue;
          const nextCue = i < CARDS.length - 1 ? CARDS[i + 1].cue : 9999;
          const isCurrent = active && frame < nextCue;
          const pop = spring({
            frame: Math.max(0, frame - card.cue),
            fps,
            config: { damping: 16, stiffness: 180 },
          });
          const scale = active ? interpolate(pop, [0, 1], [0.96, 1.0]) : 0.98;

          return (
            <div
              key={card.num}
              style={{
                borderRadius: 24,
                background: isCurrent ? `${card.color}18` : COLORS.card,
                border: `2px solid ${isCurrent ? card.color : active ? `${card.color}66` : COLORS.cardBorder}`,
                padding: "24px 28px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                opacity: active ? 1 : 0.38,
                transform: `scale(${scale})`,
                boxShadow: isCurrent ? `0 18px 44px ${card.color}25` : "0 14px 36px rgba(0,0,0,0.4)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: FONT_FAMILY, fontSize: 30, fontWeight: 900, color: COLORS.text }}>
                  {card.title}
                </span>
                <span
                  style={{
                    fontFamily: MONO_FAMILY,
                    fontSize: 22,
                    fontWeight: 900,
                    color: card.color,
                    padding: "4px 12px",
                    borderRadius: 10,
                    background: `${card.color}1a`,
                  }}
                >
                  {card.num}
                </span>
              </div>

              <div
                style={{
                  fontFamily: MONO_FAMILY,
                  fontSize: 18,
                  fontWeight: 800,
                  color: card.color,
                  background: "#060b14",
                  border: `1.5px solid ${card.color}44`,
                  borderRadius: 14,
                  padding: "16px 18px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                }}
              >
                {card.code}
              </div>

              <div style={{ fontFamily: FONT_FAMILY, fontSize: 20, fontWeight: 600, color: COLORS.muted }}>
                {card.desc}
              </div>
            </div>
          );
        })}
      </div>
    </SceneLayout>
  );
};
