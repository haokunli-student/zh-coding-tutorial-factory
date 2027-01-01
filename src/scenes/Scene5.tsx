import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[4].words;
const CARDS = [
  { num: "01", title: "三大核心约束", code: "Bᵀw=0 · Σw=0 · Σ|w|=1", desc: "因子归零、美元中性与单位总杠杆同步满足", cue: cueFrame(WORDS, "第一步定约束", 70), color: COLORS.cyan },
  { num: "02", title: "正交投影本质", code: "w_neut = w - B(BᵀB)⁻¹Bᵀw", desc: "减去风格列空间影子，只留垂直特质方向", cue: cueFrame(WORDS, "第二步做投影", 290), color: COLORS.violet },
  { num: "03", title: "稳健工程实现", code: "[B, 1] + np.linalg.lstsq", desc: "补全一列同步美元中性，lstsq 避开求逆病态", cue: cueFrame(WORDS, "第三步稳求解", 510), color: COLORS.emerald },
  { num: "04", title: "样本外权衡", code: "历史 B̂ 估未来 B_real", desc: "暴露非绝对 0 但大幅收敛，显著压低回撤", cue: cueFrame(WORDS, "第四步看样本外", 730), color: COLORS.amber }
];

export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <SceneLayout accent={COLORS.amber} badge="CHEAT SHEET" title="EP.02 因子 Beta 中性化速查卡" subtitle="定约束 · 做投影 · 稳求解 · 看样本外" contentTop={218} contentBottom={212}>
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
