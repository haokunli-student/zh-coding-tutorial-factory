import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[4].words;
const CARDS = [
  { num: "01", title: "单边换手率", code: "0.5 × Σ|w_t - w_{t-1}|", desc: "乘以 bps 费率即每期真实交易摩擦损耗", cue: cueFrame(WORDS, "第一步算换手", 70), color: COLORS.cyan },
  { num: "02", title: "多费率压力测试", code: "0 / 10 / 20 bps", desc: "剔除只在零费率下好看的纸面富贵策略", cue: cueFrame(WORDS, "第二步测多费率", 290), color: COLORS.violet },
  { num: "03", title: "严格因果 EMA", code: "ewm(span=k, adjust=False)", desc: "只用过去与当期信号，抑制频繁翻多翻空", cue: cueFrame(WORDS, "第三步做因果平滑", 510), color: COLORS.emerald },
  { num: "04", title: "换手-成本前沿", code: "扫描 EMA-1 到 EMA-8", desc: "在灵敏度与滞后间找净夏普回撤最优平衡", cue: cueFrame(WORDS, "第四步寻最优前沿", 730), color: COLORS.amber }
];

export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <SceneLayout accent={COLORS.amber} badge="CHEAT SHEET" title="EP.04 交易摩擦与因果平滑速查卡" subtitle="算换手 · 测费率 · 因果平滑 · 寻最优前沿" contentTop={218} contentBottom={212}>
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
