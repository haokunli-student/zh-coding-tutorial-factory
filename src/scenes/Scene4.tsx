import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_0 = cueFrame(WORDS, "偏差", 150);
const CUE_1 = cueFrame(WORDS, "方差", 370);
const CUE_2 = cueFrame(WORDS, "过拟合", 590);
const CUE_3 = cueFrame(WORDS, "验证集", 810);

const CARDS = [
  { title: "误差分解", formula: "偏差² + 方差 + 噪声", desc: "噪声不可约，前两项可调" },
  { title: "欠拟合", formula: "高偏差", desc: "太简单，训练验证都差" },
  { title: "过拟合", formula: "高方差", desc: "背噪声，验证误差反弹" },
  { title: "纪律", formula: "训练 / 验证 / 测试", desc: "挑参数只用验证集" }
];

const CODE_LINES = [
  "import numpy as np",
  "np.random.seed(2)",
  "x = np.sort(np.random.rand(60) * 6 - 3)",
  "y = np.sin(x) + np.random.randn(60) * 0.3",
  "idx = np.random.permutation(60)  # 打乱划分",
  "tr, va = idx[:40], idx[40:]  # 训练/验证",
  "for deg in [1, 3, 15]:  # 欠拟合到过拟合",
  "    c = np.polyfit(x[tr], y[tr], deg)",
  "    pred = np.polyval(c, x[va])",
  "    mse = np.mean((y[va] - pred) ** 2)",
  "    print(deg, round(float(mse), 3))"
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
      title={<>{"偏差-方差："}<span style={{ color: COLORS.amber }}>{"欠拟合与"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"过拟合之间"}</span></>}
      subtitle="Bias-Variance · 训练/验证划分 · 泛化"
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
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["1 0.332  3 0.096  15 1.006  # 3 次最佳"]}
        />
      </div>
    </SceneLayout>
  );
};
