import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_0 = cueFrame(WORDS, "线性组合的方差", 150);
const CUE_1 = cueFrame(WORDS, "二倍协方差", 370);
const CUE_2 = cueFrame(WORDS, "分散风险", 590);
const CUE_3 = cueFrame(WORDS, "负相关", 810);

const CARDS = [
  { title: "和的方差", formula: "Var(X+Y)=VarX+VarY+2Cov(X,Y)", desc: "交叉项来自展开平方" },
  { title: "加权组合", formula: "Var(wᵀX)=wᵀΣw", desc: "Σ 为协方差矩阵" },
  { title: "正相关", formula: "Cov>0，组合波动被放大", desc: "同涨同跌，风险叠加" },
  { title: "负相关", formula: "Cov<0，总方差被压低", desc: "分散风险的数学本质" }
];

const CODE_LINES = [
  "import numpy as np",
  "w = np.array([0.6, 0.4])  # 组合权重",
  "# 两资产负相关，协方差为负",
  "sigma = np.array([[0.04, -0.01],",
  "                  [-0.01, 0.09]])",
  "var = w @ sigma @ w  # 线性组合方差",
  "print(f\"var={var:.4f}\")  # 含交叉项",
  "print(f\"std={np.sqrt(var):.4f}\")",
  "# 负协方差压低组合总方差"
];

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(9, 4 + activeIdx * 3);
  const accent = COLORS.emerald;
  return (
    <SceneLayout
      accent={accent}
      badge="03 / VARIANCE OF SUM"
      title={<>"线性组合方差："<span style={{ color: COLORS.amber }}>"方差不能直接相加"</span>{" "}<span style={{ color: COLORS.emerald }}>"交叉项决定风险"</span></>}
      subtitle="Var(X+Y) · 协方差矩阵 · 分散风险"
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
          title="03_portfolio_var.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["var=0.0240，std=0.1549  # 低于单资产波动"]}
        />
      </div>
    </SceneLayout>
  );
};
