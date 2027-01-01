import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[4].words;
const CARDS = [
  { num: "01", title: "Ridge 强基线", code: "StandardScaler + L2", desc: "低方差抗金融高噪，所有复杂模型的基准线", cue: cueFrame(WORDS, "第一步立基线", 70), color: COLORS.cyan },
  { num: "02", title: "LightGBM / XGBoost", code: "浅树 + 强正则 + 早停", desc: "挖掘非线性与特征交互，严防高噪过拟合", cue: cueFrame(WORDS, "第二步上树模", 290), color: COLORS.violet },
  { num: "03", title: "禁用原始值直加", code: "尺度与分布形态错配", desc: "避免大跨度模型吞并低方差基线", cue: cueFrame(WORDS, "第三步防吞并", 510), color: COLORS.emerald },
  { num: "04", title: "Rank Averaging", code: "groupby('date').rank(pct=True)", desc: "横截面转百分位再平均，稳降方差提泛化", cue: cueFrame(WORDS, "第四步做排融", 730), color: COLORS.amber }
];

export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <SceneLayout accent={COLORS.amber} badge="CHEAT SHEET" title="EP.03 异构模型对比与排名集成速查卡" subtitle="立基线 · 上树模 · 防吞并 · 排名融合" contentTop={218} contentBottom={212}>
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
