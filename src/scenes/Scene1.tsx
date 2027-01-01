import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_0 = cueFrame(WORDS, "内积", 150);
const CUE_1 = cueFrame(WORDS, "L2 范数", 370);
const CUE_2 = cueFrame(WORDS, "正交", 590);
const CUE_3 = cueFrame(WORDS, "正交投影", 810);

const CARDS = [
  { title: "内积", formula: "uᵀv = Σ uᵢvᵢ", desc: "量长度与夹角" },
  { title: "L1 范数", formula: "‖u‖₁ = Σ|uᵢ|", desc: "网格距离" },
  { title: "L2 范数", formula: "‖u‖₂ = √(Σuᵢ²)", desc: "箭头真实长度" },
  { title: "正交投影", formula: "proj = (uᵀv/vᵀv)v", desc: "残差与 v 垂直" }
];

const CODE_LINES = [
  "import numpy as np",
  "u = np.array([3., 4.])  # 向量 u",
  "v = np.array([1., 0.])  # 向量 v",
  "print(u @ v)  # 内积 = 3",
  "print(np.linalg.norm(u, 1))  # L1 范数",
  "print(np.linalg.norm(u))  # L2 范数 = 5",
  "proj = (u @ v) / (v @ v) * v  # 投影",
  "print(proj)  # [3. 0.] 影子",
  "print(u - proj)  # 残差与 v 正交"
];

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(9, 4 + activeIdx * 3);
  const accent = COLORS.cyan;
  return (
    <SceneLayout
      accent={accent}
      badge="01 / INNER PRODUCT"
      title={<>"内积与范数："<span style={{ color: COLORS.amber }}>"正交看垂直"</span>{" "}<span style={{ color: COLORS.emerald }}>"投影取影子"</span></>}
      subtitle="内积 · L1/L2 范数 · 正交投影"
    >
      <div style={{ flex: 0.96, borderRadius: 22, background: COLORS.card, border: `1.5px solid ${COLORS.cardBorder}`, padding: "22px 24px", display: "flex", flexDirection: "column", gap: 14, boxShadow: "0 18px 48px rgba(0,0,0,0.45)" }}>
        {CARDS.map((card, idx) => {
          const on = frame >= cueArr[idx];
          const cur = idx === activeIdx;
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
          title="01_projection.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["内积 3，L1=7，L2=5，投影 [3. 0.]"]}
        />
      </div>
    </SceneLayout>
  );
};
