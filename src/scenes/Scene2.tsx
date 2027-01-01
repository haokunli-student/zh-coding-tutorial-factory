import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_0 = cueFrame(WORDS, "多重共线性", 150);
const CUE_1 = cueFrame(WORDS, "系数震荡", 370);
const CUE_2 = cueFrame(WORDS, "岭回归", 590);
const CUE_3 = cueFrame(WORDS, "Lasso 稀疏", 810);

const CARDS = [
  { title: "多重共线性", formula: "x₂ ≈ x₁ + 小噪声", desc: "两个特征信息几乎重复" },
  { title: "系数震荡", formula: "一正一负、数值很大", desc: "换数据就翻脸不稳定" },
  { title: "岭回归", formula: "惩罚 α·Σβ²", desc: "系数压小并趋于平分" },
  { title: "Lasso 稀疏", formula: "惩罚 α·Σ|β|", desc: "部分系数被压到零" }
];

const CODE_LINES = [
  "import numpy as np  # 导入 NumPy",
  "from sklearn.linear_model import Ridge, Lasso",
  "rng = np.random.default_rng(0)  # 固定种子",
  "x1 = rng.normal(size=80)  # 第一个特征",
  "x2 = x1 + rng.normal(scale=0.01, size=80)",
  "X = np.column_stack([x1, x2])  # 共线矩阵",
  "y = x1 + rng.normal(scale=0.3, size=80)",
  "for a in [0.001, 0.1, 1, 10]:  # 扫描阿尔法",
  "    m = Ridge(alpha=a).fit(X, y)  # 岭回归",
  "    print(a, m.coef_.round(2))  # 系数路径",
  "print(Lasso(alpha=0.1).fit(X, y).coef_.round(2))"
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
      title={<>{"多重共线性："}<span style={{ color: COLORS.amber }}>{"系数震荡复现"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"岭回归与 Lasso"}</span></>}
      subtitle="系数路径 · 二范数惩罚 · 稀疏选择"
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
          title="02_ridge_lasso.py"
          badge="scikit-learn"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["α变大系数趋稳，Lasso 留一个系数"]}
        />
      </div>
    </SceneLayout>
  );
};
