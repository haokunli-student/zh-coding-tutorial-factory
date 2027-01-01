import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_0 = cueFrame(WORDS, "多重共线性", 150);
const CUE_1 = cueFrame(WORDS, "岭回归", 370);
const CUE_2 = cueFrame(WORDS, "Lasso", 590);
const CUE_3 = cueFrame(WORDS, "稀疏", 810);

const CARDS = [
  { title: "病根", formula: "XᵀX 近奇异", desc: "求逆放大噪声，系数震荡" },
  { title: "岭回归 Ridge", formula: "β̂=(XᵀX+λI)⁻¹Xᵀy", desc: "L2 惩罚，系数整体压缩" },
  { title: "Lasso", formula: "min‖y-Xβ‖²+λ‖β‖₁", desc: "L1 惩罚，系数变零" },
  { title: "λ 怎么选", formula: "验证集 / 交叉验证", desc: "λ 越大压缩越强" }
];

const CODE_LINES = [
  "import numpy as np",
  "np.random.seed(0)",
  "x1 = np.random.randn(100)",
  "# x2 与 x1 高度相关，制造共线性",
  "X = np.c_[x1, x1 + 0.001*np.random.randn(100)]",
  "y = x1 + np.random.randn(100) * 0.1",
  "XtX = X.T @ X",
  "print('cond:', round(np.linalg.cond(XtX)))",
  "b_ols = np.linalg.solve(XtX, X.T @ y)",
  "b_r = np.linalg.solve(XtX+10*np.eye(2), X.T@y)  # 岭解",
  "print('OLS', b_ols.round(2), 'Ridge', b_r.round(2))"
];

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(11, 4 + activeIdx * 3);
  const accent = COLORS.violet;
  return (
    <SceneLayout
      accent={accent}
      badge="02 / REGULARIZATION"
      title={<>{"共线性震荡："}<span style={{ color: COLORS.amber }}>{"岭回归压缩"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"Lasso 变稀疏"}</span></>}
      subtitle="多重共线性 · Ridge L2 · Lasso L1"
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
          title="02_ridge.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["cond: 3837587  OLS [-2.95 3.96]  Ridge [0.48 0.48]"]}
        />
      </div>
    </SceneLayout>
  );
};
