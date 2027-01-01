import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_0 = cueFrame(WORDS, "偏差-方差", 150);
const CUE_1 = cueFrame(WORDS, "训练误差", 370);
const CUE_2 = cueFrame(WORDS, "验证误差", 590);
const CUE_3 = cueFrame(WORDS, "系列收官", 810);

const CARDS = [
  { title: "高偏差", formula: "次数太低、模型僵硬", desc: "训练与验证误差都高" },
  { title: "甜蜜点", formula: "验证误差谷底", desc: "复杂度与数据刚好匹配" },
  { title: "高方差", formula: "次数过高、背噪声", desc: "训练误差低验证误差升" },
  { title: "系列收官", formula: "概率→矩阵→回归→推断", desc: "公式全部亲手跑过" }
];

const CODE_LINES = [
  "import numpy as np  # 导入 NumPy",
  "rng = np.random.default_rng(0)  # 固定种子",
  "x = np.linspace(-3, 3, 120)  # 自变量",
  "y = np.sin(x) + rng.normal(0, 0.2, 120)",
  "idx = rng.permutation(120)  # 打乱顺序",
  "tr, te = idx[:84], idx[84:]  # 划分数据",
  "for d in [1, 3, 6, 12, 20]:  # 多项式次数",
  "    c = np.polyfit(x[tr], y[tr], d)  # 拟合",
  "    etr = np.mean((y[tr]-np.polyval(c,x[tr]))**2)",
  "    ete = np.mean((y[te]-np.polyval(c,x[te]))**2)",
  "    print(d, round(etr,3), round(ete,3))"
];

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(11, 4 + activeIdx * 3);
  const accent = COLORS.amber;
  return (
    <SceneLayout
      accent={accent}
      badge="04 / BIAS-VARIANCE"
      title={<>{"偏差-方差实验："}<span style={{ color: COLORS.amber }}>{"次数越高越好？"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"验证误差说了算"}</span></>}
      subtitle="多项式次数 · 训练/验证误差 · 系列收官"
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
          title="04_bias_variance.py"
          badge="NumPy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["训练误差降，验证误差先降后升"]}
        />
      </div>
    </SceneLayout>
  );
};
