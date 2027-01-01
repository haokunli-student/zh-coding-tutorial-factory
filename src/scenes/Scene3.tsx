import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_0 = cueFrame(WORDS, "增广矩阵", 150);
const CUE_1 = cueFrame(WORDS, "最小二乘", 370);
const CUE_2 = cueFrame(WORDS, "归一化", 590);
const CUE_3 = cueFrame(WORDS, "残差校验", 810);

const CARDS = [
  { title: "增广全一列", formula: "B_aug = [B, 1]", desc: "将截距全一列并入 B，一次投影同步美元中性" },
  { title: "最小二乘求解", formula: "np.linalg.lstsq", desc: "用 SVD 数值稳健求解，绝不直接对 BᵀB 求逆" },
  { title: "单位杠杆缩放", formula: "w_res / Σ|w_res|", desc: "缩放不改变正交性，轻松锁定总杠杆为 1" },
  { title: "上线残差校验", formula: "assert max|B_augᵀw| < 1e-10", desc: "每次调仓前强制断言暴露与权重和全部归零" }
];

const CARD_LINES: number[][] = [[3, 4], [5, 6], [7, 8], [9]];

const CODE_LINES = [
  "import numpy as np",
  "def neutralize_weights(w, B):",
  "    # 拼入全 1 列构成增广矩阵，同步满足美元中性",
  "    B_aug = np.column_stack([B, np.ones(len(w))])",
  "    # 用 lstsq 稳健求解投影，避免直接求逆数值病态",
  "    coef, *_ = np.linalg.lstsq(B_aug, w, rcond=None)",
  "    w_res = w - B_aug @ coef",
  "    return w_res / np.abs(w_res).sum()   # 单位杠杆归一化",
  "w_n = neutralize_weights(w_raw, B); assert np.allclose(B.T @ w_n, 0)"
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
      badge="03 / PYTHON IMPL"
      title={<>{"工程实现："}<span style={{ color: COLORS.amber }}>{"增广矩阵 + lstsq"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"一步稳健求解"}</span></>}
      subtitle="补全一列同步美元中性 · 避开求逆数值病态"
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
          title="03_neutralize_impl.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["sum(w_n)=0.0 | sum(|w_n|)=1.0 | max|B^T w_n|=1.2e-16 ✓"]}
        />
      </div>
    </SceneLayout>
  );
};
