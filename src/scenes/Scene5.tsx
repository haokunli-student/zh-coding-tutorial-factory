import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[4].words;
const CARDS = [
  { num: "01", title: "第一步拼设计矩阵", code: "β=(XᵀX)⁻¹Xᵀy，查 Xᵀ残差=0", desc: "解析解与 lstsq 对照", cue: cueFrame(WORDS, "第一步拼设计矩阵", 70), color: COLORS.cyan },
  { num: "02", title: "第二步查共线性", code: "Ridge 稳系数，Lasso 压零", desc: "震荡源于信息重复", cue: cueFrame(WORDS, "第二步查共线性", 290), color: COLORS.violet },
  { num: "03", title: "第三步读 p 值", code: "ttest_1samp + 95% CI", desc: "检验管有没有，区间管多大", cue: cueFrame(WORDS, "第三步读 p 值", 510), color: COLORS.emerald },
  { num: "04", title: "第四步看验证误差", code: "次数↑ 训练↓ 验证先↓后↑", desc: "选谷底，不选训练最优", cue: cueFrame(WORDS, "第四步看验证误差", 730), color: COLORS.amber }
];

export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <SceneLayout accent={COLORS.amber} badge="CHEAT SHEET" title="EP.06 手把手实战（二）速查卡" subtitle="OLS · 正则化 · t 检验 · 偏差-方差" contentTop={218} contentBottom={212}>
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
