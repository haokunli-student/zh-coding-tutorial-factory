import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_0 = cueFrame(WORDS, "持仓漂移", 150);
const CUE_1 = cueFrame(WORDS, "自动变大", 370);
const CUE_2 = cueFrame(WORDS, "期末权重", 590);
const CUE_3 = cueFrame(WORDS, "归一化", 810);

const CARDS = [
  { title: "持仓漂移现象", formula: "w_{t-1} 随行情演变", desc: "调仓间隔期内，各资产净值增速完全不同" },
  { title: "赢家权重膨胀", formula: "涨得多 → 占比自动变大", desc: "跌得多的资产占比自动萎缩，仓位偏离初值" },
  { title: "期末真实权重", formula: "w_{t⁻} ≠ w_{t-1}", desc: "下次调仓前手里实际拿着的是漂移后的仓位" },
  { title: "精确还原公式", formula: "w_{t⁻} = w_{t-1}(1+r)/(1+r_p)", desc: "按期末净值归一化，精确算出漂移后权重" }
];

const CARD_LINES: number[][] = [[2, 3], [4, 5], [6, 7], [8, 9]];

const CODE_LINES = [
  "import numpy as np",
  "# 期初等权持仓 w_{t-1} = [0.5, 0.5]，当期资产收益 r_t = [+20%, -10%]",
  "w_prev = np.array([0.5, 0.5])",
  "r_t    = np.array([0.20, -0.10])",
  "# 涨得多的资产期末市值膨胀为 0.60，跌得多的萎缩为 0.45",
  "gross_val = w_prev * (1.0 + r_t)",
  "port_ret  = float(w_prev @ r_t)           # 组合收益 +5.0%",
  "w_drift   = gross_val / (1.0 + port_ret)  # 期末净值归一化",
  "print('w_prev:', w_prev, '-> w_drift:', np.round(w_drift, 4))"
];

export const Scene3: React.FC = () => {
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
  const accent = COLORS.emerald;
  return (
    <SceneLayout
      accent={accent}
      badge="03 / WEIGHT DRIFT"
      title={<>{"持仓漂移："}<span style={{ color: COLORS.amber }}>{"涨跌自动改权重"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"还原期末仓位"}</span></>}
      subtitle="w_{t⁻} = w_{t-1}·(1+r_t) / (1+r_p) · 调仓前真实持仓"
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
          title="03_weight_drift.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["w_prev: [0.5 0.5] -> w_drift: [0.5714 0.4286]  # 自动偏离 7.1%!"]}
        />
      </div>
    </SceneLayout>
  );
};
