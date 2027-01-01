import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[4].words;
const CARDS = [
  { num: "01", title: "恒定风险预算", code: "L_t = σ_target / σ̂_lag", desc: "低波适度加仓、高波主动减仓，平滑跨年波动", cue: cueFrame(WORDS, "第一步懂直觉", 70), color: COLORS.cyan },
  { num: "02", title: "严格滞后红线", code: "shift(1 + embargo)", desc: "只用历史收盘波动，杜绝偷看暴跌事后躲坑", cue: cueFrame(WORDS, "第二步守红线", 290), color: COLORS.violet },
  { num: "03", title: "无约束成本陷阱", code: "排序未变但换手爆表", desc: "10–20 bps 下高频调杠杆摩擦常吞噬收益", cue: cueFrame(WORDS, "第三步避陷阱", 510), color: COLORS.emerald },
  { num: "04", title: "缓冲带 + 杠杆平滑", code: "|ΔL| > δ + 因果 EMA", desc: "砍掉 70%+ 无效调仓，守住扣费后净夏普", cue: cueFrame(WORDS, "第四步加缓冲", 730), color: COLORS.amber }
];

export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <SceneLayout accent={COLORS.amber} badge="CHEAT SHEET" title="EP.04 波动率目标缩放速查卡" subtitle="懂直觉 · 守红线 · 避陷阱 · 加缓冲" contentTop={218} contentBottom={212}>
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 22 }}>
        {CARDS.map((card, i) => {
          const active = frame >= card.cue;
          const nextCue = i < CARDS.length - 1 ? CARDS[i + 1].cue : 9999;
          const isCurrent = active && frame < nextCue;
          const pop = spring({ frame: Math.max(0, frame - card.cue), fps, config: { damping: 16, stiffness: 180 } });
          const scale = active ? interpolate(pop, [0, 1], [0.96, 1.0]) : 0.98;
          return (
            <div key={card.num} style={{ borderRadius: 22, background: COLORS.card, border: `2px solid ${isCurrent ? card.color : COLORS.cardBorder}`, padding: "26px 30px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 10, opacity: active ? 1 : 0.45, transform: `scale(${scale})` }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 20, fontWeight: 900, color: card.color }}>{card.num}</div>
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 30, fontWeight: 900, color: COLORS.text }}>{card.title}</div>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 19, fontWeight: 800, color: COLORS.amber }}>{card.code}</div>
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 19, fontWeight: 700, color: COLORS.muted, lineHeight: 1.45 }}>{card.desc}</div>
            </div>
          );
        })}
      </div>
    </SceneLayout>
  );
};
