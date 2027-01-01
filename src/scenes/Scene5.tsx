import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[4].words;
const CARDS = [
  { num: "01", title: "横截面预测", code: "Long Top / Short Bot", desc: "不赌大盘方向，只排同一期相对强弱", cue: cueFrame(WORDS, "第一步看横截面", 70), color: COLORS.cyan },
  { num: "02", title: "Spearman RankIC", code: "corr(rank(ŷ), rank(y))", desc: "替代 MSE/R²，天然免疫极端肥尾收益", cue: cueFrame(WORDS, "第二步算 RankIC", 290), color: COLORS.violet },
  { num: "03", title: "稳定性 ICIR", code: "Mean(IC) / Std(IC)", desc: "配合 t 值与正 IC 胜率筛掉伪信号", cue: cueFrame(WORDS, "第三步看 ICIR", 510), color: COLORS.emerald },
  { num: "04", title: "IC 衰减曲线", code: "h = 1w, 2w, 4w, 8w", desc: "看信号保质期，定调仓频率控换手", cue: cueFrame(WORDS, "第四步查衰减", 730), color: COLORS.amber }
];

export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <SceneLayout accent={COLORS.amber} badge="CHEAT SHEET" title="EP.01 横截面预测与排序指标速查卡" subtitle="横截面 · RankIC · ICIR · IC 衰减，一页带走" contentTop={218} contentBottom={212}>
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
