import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_0 = cueFrame(WORDS, "对称矩阵", 150);
const CUE_1 = cueFrame(WORDS, "半正定", 370);
const CUE_2 = cueFrame(WORDS, "二次型", 590);
const CUE_3 = cueFrame(WORDS, "协方差矩阵", 810);

const CARDS = [
  { title: "对称矩阵", formula: "Aᵀ = A", desc: "协方差矩阵典型" },
  { title: "二次型", formula: "wᵀΣw", desc: "组合的方差" },
  { title: "半正定 PSD", formula: "wᵀΣw ≥ 0", desc: "对任意 w 成立" },
  { title: "特征值判据", formula: "λᵢ ≥ 0", desc: "全非负即 PSD" }
];

const CODE_LINES = [
  "import numpy as np",
  "X = np.random.randn(100, 3)  # 样本",
  "Sigma = np.cov(X, rowvar=False)  # 协方差",
  "print(np.allclose(Sigma, Sigma.T))  # 对称",
  "w = np.array([0.5, -0.3, 0.2])  # 权重",
  "print(w @ Sigma @ w)  # 二次型 >= 0",
  "print(np.linalg.eigvalsh(Sigma))  # 特征值",
  "# 特征值全非负 <=> 半正定 PSD"
];

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(8, 4 + activeIdx * 3);
  const accent = COLORS.emerald;
  return (
    <SceneLayout
      accent={accent}
      badge="03 / SYMMETRIC & PSD"
      title={<>"对称矩阵："<span style={{ color: COLORS.amber }}>"半正定守方差"</span>{" "}<span style={{ color: COLORS.emerald }}>"二次型非负"</span></>}
      subtitle="对称矩阵 · PSD · wᵀΣw ≥ 0"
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
          title="03_psd.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["对称 True，二次型非负，特征值全 >= 0"]}
        />
      </div>
    </SceneLayout>
  );
};
