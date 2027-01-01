import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_0 = cueFrame(WORDS, "列空间", 150);
const CUE_1 = cueFrame(WORDS, "正交投影", 370);
const CUE_2 = cueFrame(WORDS, "减掉", 590);
const CUE_3 = cueFrame(WORDS, "特质方向", 810);

const CARDS = [
  { title: "风格列空间", formula: "Col(B) ⊂ ℝᴺ", desc: "K 个因子的暴露向量张成公共风格子空间" },
  { title: "正交投影分量", formula: "w_proj = B(BᵀB)⁻¹Bᵀw", desc: "原始权重 w 落在公共风格上的“影子”" },
  { title: "残差剔除公式", formula: "w_neut = w - w_proj", desc: "从原始权重里减掉风格影子，剩下正交残差" },
  { title: "纯粹特质方向", formula: "w_neut ⊥ Col(B)", desc: "只保留与公共风格垂直的个股与行业特质方向" }
];

const CARD_LINES: number[][] = [[2, 3, 4], [5, 6], [7, 8], [9]];

const CODE_LINES = [
  "import numpy as np",
  "# B: (N, K) 资产对 K 个风险因子的载荷矩阵",
  "# 1) 计算权重 w 在 B 列空间上的投影系数",
  "coef = np.linalg.inv(B.T @ B) @ (B.T @ w)",
  "# 2) 还原公共风格投影分量 w_proj",
  "w_proj = B @ coef",
  "# 3) 减掉投影分量 -> 只留与风格正交的特质权重",
  "w_neut = w - w_proj",
  "print('Orthogonal check:', np.round(B.T @ w_neut, 8))"
];

export const Scene2: React.FC = () => {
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
  const accent = COLORS.violet;
  return (
    <SceneLayout
      accent={accent}
      badge="02 / PROJECTION"
      title={<>{"几何本质："}<span style={{ color: COLORS.amber }}>{"向列空间投影"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"减掉风格分量"}</span></>}
      subtitle="w_neut = w - B(BᵀB)⁻¹Bᵀw · 线性代数直接落地"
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
          title="02_orthogonal_proj.py"
          badge="numpy.linalg"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Orthogonal check: [0. 0. 0.]  # 与所有风险因子严格正交"]}
        />
      </div>
    </SceneLayout>
  );
};
