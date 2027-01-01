import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[4].words;
const CARDS = [
  { num: "01", title: "t-2 严格滞后", code: "shift(2) / Mom(12-1)", desc: "避短期反转噪声，确保基本面数据公开落地", cue: cueFrame(WORDS, "第一步严守滞后", 70), color: COLORS.cyan },
  { num: "02", title: "滚动窗 + 隔离窗", code: "[t-W-E, t-E) 估 B̂", desc: "杜绝未来市场联动结构泄露进中性化矩阵", cue: cueFrame(WORDS, "第二步滚动隔离", 290), color: COLORS.violet },
  { num: "03", title: "还原漂移权重", code: "w_{t⁻}=w_{t-1}(1+r)/(1+r_p)", desc: "按期间涨跌精确还原调仓前的实际持仓", cue: cueFrame(WORDS, "第三步还原漂移", 510), color: COLORS.emerald },
  { num: "04", title: "漂移换手率", code: "0.5 × Σ|w_t - w_{t⁻}|", desc: "计入被动再平衡，拒绝朴素目标相减漏算", cue: cueFrame(WORDS, "第四步算准换手", 730), color: COLORS.amber }
];

export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <SceneLayout accent={COLORS.amber} badge="CHEAT SHEET" title="EP.03 严格滞后与漂移换手速查卡" subtitle="严滞后 · 滚动隔离 · 还漂移 · 准扣费" contentTop={218} contentBottom={212}>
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
