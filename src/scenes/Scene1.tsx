import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_0 = cueFrame(WORDS, "波动率缩放", 150);
const CUE_1 = cueFrame(WORDS, "平静期", 370);
const CUE_2 = cueFrame(WORDS, "杠杆系数", 590);
const CUE_3 = cueFrame(WORDS, "风险预算", 810);

const CARDS = [
  { title: "波动率缩放直觉", formula: "Vol-Targeting", desc: "随市场波动动态调仓，告别固定仓位硬扛" },
  { title: "低波加 / 高波减", formula: "平静放大 · 危机减仓", desc: "市场平静时适度加杠杆，剧烈震荡时主动降仓" },
  { title: "动态杠杆系数", formula: "L_t = σ_target / σ̂", desc: "目标波动除以估计波动，并设上下限防极端" },
  { title: "恒定风险预算", formula: "跨年份波动趋稳", desc: "避免单次高波危机主导全年净值与最大回撤" }
];

const CARD_LINES: number[][] = [[2, 3], [4], [5, 6], [7, 8, 9]];

const CODE_LINES = [
  "import numpy as np, pandas as pd",
  "# 目标年化波动率 10%，用过去 60 日年化波动率算杠杆",
  "sigma_target = 0.10",
  "sigma_hat = port_ret.rolling(60).std() * np.sqrt(252)",
  "# 动态杠杆系数（并设置上下限防止极端放大）",
  "lev = (sigma_target / sigma_hat).clip(0.2, 2.0)",
  "# 缩放组合权重，使不同年份承担恒定风险预算",
  "w_scaled = w_neut.mul(lev, axis=0)",
  "print(f'Realized Vol: raw={raw_vol:.1%} -> target={scaled_vol:.1%}')"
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
      badge="01 / VOL TARGETING"
      title={<>{"波动率缩放："}<span style={{ color: COLORS.amber }}>{"恒定风险预算"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"平静加仓震荡减仓"}</span></>}
      subtitle="L_t = σ_target / σ̂_lag · 动态调节组合杠杆系数"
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
          title="01_vol_targeting.py"
          badge="pandas"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Realized Vol: raw=16.8% -> target=10.3%  # 跨年波动趋稳"]}
        />
      </div>
    </SceneLayout>
  );
};
