import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_0 = cueFrame(WORDS, "设计矩阵", 150);
const CUE_1 = cueFrame(WORDS, "解析解", 370);
const CUE_2 = cueFrame(WORDS, "lstsq 对照", 590);
const CUE_3 = cueFrame(WORDS, "残差正交", 810);

const CARDS = [
  { title: "设计矩阵", formula: "X = [1, x]", desc: "全一列对应截距项" },
  { title: "解析解", formula: "β = (XᵀX)⁻¹Xᵀy", desc: "正规方程的闭式解" },
  { title: "lstsq 对照", formula: "np.linalg.lstsq", desc: "与解析解互相验证" },
  { title: "残差正交", formula: "Xᵀ(y − Xβ) = 0", desc: "残差垂直于每一列" }
];

const CODE_LINES = [
  "import numpy as np  # 导入 NumPy",
  "rng = np.random.default_rng(0)  # 固定种子",
  "x = rng.normal(size=100)  # 生成自变量",
  "y = 2 + 3 * x  # 真值截距2斜率3",
  "y = y + rng.normal(scale=0.5, size=100)",
  "X = np.column_stack([np.ones(100), x])",
  "beta = np.linalg.inv(X.T @ X) @ X.T @ y",
  "beta2, *_ = np.linalg.lstsq(X, y, rcond=None)",
  "resid = y - X @ beta  # 计算残差",
  "print(beta.round(3), beta2.round(3))",
  "print((X.T @ resid).round(8))  # 应接近0"
];

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(11, 4 + activeIdx * 3);
  const accent = COLORS.cyan;
  return (
    <SceneLayout
      accent={accent}
      badge="01 / OLS HANDS-ON"
      title={<>{"从零实现 OLS："}<span style={{ color: COLORS.amber }}>{"解析解求系数"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"残差正交来验证"}</span></>}
      subtitle="设计矩阵 · 正规方程 · lstsq 对照"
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
          title="01_ols_from_scratch.py"
          badge="NumPy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["beta≈[2.0, 3.0]，Xᵀ·残差≈[0, 0]"]}
        />
      </div>
    </SceneLayout>
  );
};
