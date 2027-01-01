import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_0 = cueFrame(WORDS, "随机数生成器", 150);
const CUE_1 = cueFrame(WORDS, "概率密度", 370);
const CUE_2 = cueFrame(WORDS, "累积概率", 590);
const CUE_3 = cueFrame(WORDS, "分位数", 810);

const CARDS = [
  { title: "抽样", formula: "rng.normal(0, 1, N)", desc: "先查均值与标准差" },
  { title: "密度 pdf", formula: "norm.pdf(0)≈0.3989", desc: "曲线高度不是概率" },
  { title: "累积 cdf", formula: "norm.cdf(1.96)≈0.975", desc: "左边面积即概率" },
  { title: "分位数 ppf", formula: "norm.ppf(0.975)=1.96", desc: "cdf 的逆运算" }
];

const CODE_LINES = [
  "import numpy as np",
  "from scipy.stats import norm",
  "rng = np.random.default_rng(42)  # 种子",
  "x = rng.normal(0, 1, 100000)  # 抽样",
  "print(round(x.mean(), 4), round(x.std(), 4))",
  "print(round(norm.pdf(0), 4))  # 概率密度",
  "print(round(norm.cdf(1.96), 4))  # 累积概率",
  "print(round(norm.ppf(0.975), 4))  # 分位数",
  "h, e = np.histogram(x, bins=6,  # 直方图",
  "                    range=(-3, 3), density=True)",
  "print(np.round(h, 3))  # 对照 pdf 高度"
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
      badge="01 / SIMULATION"
      title={<>{"模拟分布："}<span style={{ color: COLORS.amber }}>{"抽样对照 PDF"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"分位数反查"}</span></>}
      subtitle="default_rng · norm.pdf / cdf / ppf · 直方图"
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
          title="01_simulate.py"
          badge="numpy + scipy.stats"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["-0.0042 1.0037 | pdf(0)=0.3989 | ppf(0.975)=1.96"]}
        />
      </div>
    </SceneLayout>
  );
};
