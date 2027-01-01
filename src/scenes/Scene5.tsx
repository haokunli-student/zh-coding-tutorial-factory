import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[4].words;
const CARDS = [
  { num: "01", title: "拒绝单看总收益", code: "总收益 = β·F + α", desc: "先分清公共风格风险溢价与主动选股能力", cue: cueFrame(WORDS, "第一步看拆解", 70), color: COLORS.cyan },
  { num: "02", title: "Fama-French 五因子", code: "Mkt · SMB · HML · RMW · CMA", desc: "从 CAPM 升级五因子，剥离市值估值盈利投资", cue: cueFrame(WORDS, "第二步上五因子", 290), color: COLORS.violet },
  { num: "03", title: "警惕普通 OLS 虚高", code: "自相关 + 波动率聚集", desc: "违背 i.i.d. 导致普通标准误偏小、t 值虚高", cue: cueFrame(WORDS, "第三步防 OLS 坑", 510), color: COLORS.emerald },
  { num: "04", title: "Newey-West HAC", code: "cov_type='HAC', maxlags=L", desc: "修正不确定性后 t_HAC 仍显著才算真 Alpha", cue: cueFrame(WORDS, "第四步看 HAC", 730), color: COLORS.amber }
];

export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <SceneLayout accent={COLORS.amber} badge="CHEAT SHEET" title="EP.01 多因子归因与 HAC 检验速查卡" subtitle="看拆解 · 上五因子 · 防 OLS 坑 · 验 HAC" contentTop={218} contentBottom={212}>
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
