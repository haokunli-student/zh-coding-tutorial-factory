import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_0 = cueFrame(WORDS, "风险因子", 150);
const CUE_1 = cueFrame(WORDS, "美元中性", 370);
const CUE_2 = cueFrame(WORDS, "单位杠杆", 590);
const CUE_3 = cueFrame(WORDS, "公平对比", 810);

const CARDS = [
  { title: "因子暴露归零", formula: "Bᵀw = 0", desc: "组合对大盘、市值、估值等风险因子净暴露为 0" },
  { title: "美元中性约束", formula: "Σ w_i = 0", desc: "多头与空头总市值完全相等，净敞口为零" },
  { title: "单位总杠杆", formula: "Σ |w_i| = 1", desc: "多头占 0.5、空头占 -0.5，统一风险尺度" },
  { title: "策略公平对比", formula: "剥离风格看纯 α", desc: "确保不同信号在同一杠杆与零风格下横向评测" }
];

const CARD_LINES: number[][] = [[2, 3], [4, 5], [6, 7], [8, 9]];

const CODE_LINES = [
  "import numpy as np",
  "# 目标 1: 对所有风险因子的加权暴露严格归零",
  "#   B.T @ w == 0   (K 个风格因子暴露全为 0)",
  "# 目标 2: 美元中性 (多空市值完全对冲)",
  "#   w.sum() == 0",
  "# 目标 3: 单位总杠杆 (多空总仓位 = 1)",
  "#   np.abs(w).sum() == 1.0",
  "raw_exp = B.T @ w_raw          # 检查原始风格暴露",
  "print('Raw exposure:', np.round(raw_exp, 3))"
];

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  // Pick the most recently triggered cue by timestamp (safe even if cues are non-monotonic)
  let activeIdx = 0;
  let bestCue = -1;
  cueArr.forEach((c, idx) => {
    if (frame >= c && c >= bestCue) {
      bestCue = c;
      activeIdx = idx;
    }
  });
  const activeLines = CARD_LINES[activeIdx] || [9];
  // Reveal code monotonically up to the furthest triggered card's block
  const maxShownLine = cueArr.reduce((mx, c, idx) => {
    if (frame >= c || idx === activeIdx) {
      const seg = CARD_LINES[idx] || [];
      const end = seg.length > 0 ? seg[seg.length - 1] : 0;
      return Math.max(mx, end);
    }
    return mx;
  }, activeLines[activeLines.length - 1] || 9);
  const visibleLines = Math.min(9, Math.max(1, maxShownLine));
  const accent = COLORS.cyan;
  return (
    <SceneLayout
      accent={accent}
      badge="01 / CONSTRAINTS"
      title={<>{"中性化目标："}<span style={{ color: COLORS.amber }}>{"因子归零"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"美元中性与单位杠杆"}</span></>}
      subtitle="Bᵀw = 0 · Σw_i = 0 · Σ|w_i| = 1 三大组合铁律"
    >
      <div style={{ flex: 0.96, borderRadius: 22, background: COLORS.card, border: `1.5px solid ${COLORS.cardBorder}`, padding: "22px 24px", display: "flex", flexDirection: "column", gap: 14, boxShadow: "0 18px 48px rgba(0,0,0,0.45)" }}>
        {CARDS.map((card, idx) => {
          const cur = idx === activeIdx;
          const on = cur || frame >= cueArr[idx];
          return (
            <div key={card.title} style={{ flex: 1, borderRadius: 16, padding: "14px 20px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 5, background: cur ? `${accent}1f` : "rgba(30,41,59,0.6)", border: `1.5px solid ${cur ? accent : "rgba(148,163,184,0.18)"}`, opacity: on ? 1 : 0.42 }}>
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 19, fontWeight: 900, color: cur ? accent : COLORS.muted }}>{card.title}</div>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 23, fontWeight: 900, color: COLORS.text }}>{card.formula}</div>
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 17, fontWeight: 700, color: COLORS.muted }}>{card.desc}</div>
            </div>
          );
        })}
      </div>
      <div style={{ flex: 1.04, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="01_constraints.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Raw exposure: [ 0.62 -0.41  0.35]  # 严重偏向大盘与小盘风格!"]}
        />
      </div>
    </SceneLayout>
  );
};
