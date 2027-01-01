import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_0 = cueFrame(WORDS, "平方和最小", 150);
const CUE_1 = cueFrame(WORDS, "列空间", 370);
const CUE_2 = cueFrame(WORDS, "残差", 590);
const CUE_3 = cueFrame(WORDS, "正交投影", 810);

const CARDS = [
  { title: "目标函数", formula: "min ‖y-Xβ‖²", desc: "残差平方和最小" },
  { title: "几何本质", formula: "ŷ = 投影(y)", desc: "列空间里离 y 最近的点" },
  { title: "正交条件", formula: "Xᵀ(y-Xβ̂)=0", desc: "残差 ⊥ 每一列" },
  { title: "解析解", formula: "β̂=(XᵀX)⁻¹Xᵀy", desc: "正规方程的解" }
];

const CODE_LINES = [
  "import numpy as np",
  "np.random.seed(0)  # 固定随机种子",
  "X = np.random.randn(100, 3)  # 设计矩阵",
  "beta = np.array([2.0, -1.0, 0.5])  # 真系数",
  "y = X @ beta + np.random.randn(100) * 0.3",
  "beta_hat, *_ = np.linalg.lstsq(X, y, rcond=None)",
  "resid = y - X @ beta_hat  # 残差",
  "print('beta_hat:', beta_hat.round(3))",
  "print('X^T r:', (X.T @ resid).round(8))  # 近零"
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
      badge="01 / OLS"
      title={<>{"最小二乘："}<span style={{ color: COLORS.amber }}>{"把 y 投影到"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"列空间上"}</span></>}
      subtitle="目标函数 · 正规方程 · 解析解 (XᵀX)⁻¹Xᵀy"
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
          title="01_ols.py"
          badge="numpy.linalg"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["beta_hat: [1.981 -1.021 0.52]  X^T r: [0. 0. 0.]"]}
        />
      </div>
    </SceneLayout>
  );
};
