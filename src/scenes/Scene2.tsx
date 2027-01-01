import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_0 = cueFrame(WORDS, "概率加权的平均值", 150);
const CUE_1 = cueFrame(WORDS, "线性", 370);
const CUE_2 = cueFrame(WORDS, "方差", 590);
const CUE_3 = cueFrame(WORDS, "标准差西格玛", 810);

const CARDS = [
  { title: "期望", formula: "E[X]=Σx·P(x) / ∫x·f(x)dx", desc: "概率加权平均，分布重心" },
  { title: "线性性质", formula: "E[aX+bY]=aE[X]+bE[Y]", desc: "不要求 X、Y 独立" },
  { title: "方差", formula: "Var(X)=E[(X-E[X])²]", desc: "离重心的平均平方距离" },
  { title: "缩放规律", formula: "Var(aX+b)=a²Var(X)", desc: "平移不变，缩放要平方" }
];

const CODE_LINES = [
  "import numpy as np",
  "rng = np.random.default_rng(0)",
  "x = rng.normal(10, 2, 100000)  # 均值10",
  "y = rng.normal(5, 1, 100000)  # 均值5",
  "print(x.mean(), x.var())  # 约10和4",
  "print((2*x + 3*y).mean())  # 约35",
  "print((2*x + 3).var())  # 约16",
  "print(x.std())  # 标准差约2"
];

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(8, 4 + activeIdx * 3);
  const accent = COLORS.violet;
  return (
    <SceneLayout
      accent={accent}
      badge="02 / EXPECTATION"
      title={<>"期望方差："<span style={{ color: COLORS.amber }}>"期望是重心"</span>{" "}<span style={{ color: COLORS.emerald }}>"方差是散布"</span></>}
      subtitle="E[aX+bY] · Var(aX+b)=a²Var(X)"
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
          title="02_expectation.py"
          badge="NumPy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["约 10.0 4.0 / 35.0 / 16.0 / 2.0"]}
        />
      </div>
    </SceneLayout>
  );
};
