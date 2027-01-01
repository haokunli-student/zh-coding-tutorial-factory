import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_0 = cueFrame(WORDS, "朴素换手率", 150);
const CUE_1 = cueFrame(WORDS, "被动再平衡", 370);
const CUE_2 = cueFrame(WORDS, "交易成本", 590);
const CUE_3 = cueFrame(WORDS, "漂移换手率", 810);

const CARDS = [
  { title: "朴素换手误区", formula: "0.5 × Σ|w_t - w_{t-1}|", desc: "直接用两期目标权重相减，忽略期间涨跌" },
  { title: "被动再平衡", formula: "目标不变也要调仓", desc: "卖掉涨多的、补买跌多的才能拉回目标比例" },
  { title: "错算交易成本", formula: "系统性低估摩擦", desc: "等权静态组合被朴素法误算为零换手" },
  { title: "漂移换手率", formula: "0.5 × Σ|w_t - w_{t⁻}|", desc: "用新目标减去漂移后期末权重，扣费才精准" }
];

const CARD_LINES: number[][] = [[2, 3], [4, 5], [6, 7], [8, 9]];

const CODE_LINES = [
  "import numpy as np",
  "# 本期目标权重 w_target 与上期相同 [0.5, 0.5]",
  "w_target = np.array([0.5, 0.5])",
  "# 朴素法：两期目标直接相减 -> 误算为 0 换手！",
  "to_naive = 0.5 * np.abs(w_target - w_prev).sum()",
  "# 漂移法：新目标减去期末漂移权重 w_drift",
  "to_drift = 0.5 * np.abs(w_target - w_drift).sum()",
  "cost_diff_bps = (to_drift - to_naive) * 20   # 20 bps 下每期漏算",
  "print(f'Naive TO={to_naive:.2%} vs Drift TO={to_drift:.2%} (漏算 {cost_diff_bps:.2f} bps)')"
];

export const Scene4: React.FC = () => {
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
  const accent = COLORS.amber;
  return (
    <SceneLayout
      accent={accent}
      badge="04 / DRIFT TURNOVER"
      title={<>{"真实换手率："}<span style={{ color: COLORS.amber }}>{"告别朴素相减"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"按漂移精准扣费"}</span></>}
      subtitle="TO_real = 0.5 × Σ|w_t - w_{t⁻}| · 补全被动再平衡成本"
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
          title="04_drift_turnover.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Naive TO=0.00% vs Drift TO=7.14% (每期漏算 1.43 bps 成本!)"]}
        />
      </div>
    </SceneLayout>
  );
};
