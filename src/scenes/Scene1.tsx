import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_0 = cueFrame(WORDS, "随机变量", 150);
const CUE_1 = cueFrame(WORDS, "概率密度函数", 370);
const CUE_2 = cueFrame(WORDS, "累积分布函数", 590);
const CUE_3 = cueFrame(WORDS, "九十分位数", 810);

const CARDS = [
  { title: "PMF 离散", formula: "P(X=x)", desc: "柱高就是该取值的概率" },
  { title: "PDF 连续", formula: "P(a≤X≤b)=∫ₐᵇ f(x)dx", desc: "面积才是概率，单点为零" },
  { title: "CDF 累积", formula: "F(x)=P(X≤x)", desc: "从左累加，单调升到 1" },
  { title: "分位数", formula: "qₚ=F⁻¹(p)", desc: "给定 p 反查横轴位置" }
];

const CODE_LINES = [
  "import numpy as np",
  "from scipy import stats",
  "x = np.linspace(-3, 3, 7)  # 取样点",
  "pdf = stats.norm.pdf(x)  # 密度看形状",
  "cdf = stats.norm.cdf(x)  # 累积看面积",
  "q90 = stats.norm.ppf(0.90)  # 90%分位数",
  "print(np.round(pdf, 3))",
  "print(np.round(cdf, 3))",
  "print(f'q90={q90:.3f}')  # 约1.282"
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
      badge="01 / DISTRIBUTION"
      title={<>"概率分布："<span style={{ color: COLORS.amber }}>"PDF 看形状"</span>{" "}<span style={{ color: COLORS.emerald }}>"CDF 看累积"</span></>}
      subtitle="PDF/PMF · CDF · 分位数 Quantile"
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
          title="01_distribution.py"
          badge="scipy.stats"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["q90=1.282  # 标准正态 90% 分位数"]}
        />
      </div>
    </SceneLayout>
  );
};
