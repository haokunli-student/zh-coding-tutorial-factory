import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_0 = cueFrame(WORDS, "大数定律", 150);
const CUE_1 = cueFrame(WORDS, "中心极限定理", 370);
const CUE_2 = cueFrame(WORDS, "标准误", 590);
const CUE_3 = cueFrame(WORDS, "i i d 假设", 810);

const CARDS = [
  { title: "大数定律", formula: "x̄ → E[X] (n→∞)", desc: "平均磨平噪声，贴近期望" },
  { title: "中心极限定理", formula: "x̄ ≈ N(μ, σ²/n)", desc: "原分布再歪，均值趋正态" },
  { title: "标准误", formula: "SE=σ/√n", desc: "误差减半，样本要四倍" },
  { title: "iid 边界", formula: "独立同分布+有限方差", desc: "相关/重尾/漂移时失效" }
];

const CODE_LINES = [
  "import numpy as np",
  "rng = np.random.default_rng(1)",
  "# 大数定律与中心极限定理实演",
  "pop = rng.exponential(1, 100000)  # 歪分布",
  "for n in [1, 10, 100, 1000]:",
  "    m = rng.choice(pop, (2000, n)).mean(1)",
  "    print(n, round(m.std(), 3))  # 标准误",
  "# n越大, 标准误约按1/sqrt(n)缩小"
];

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(8, 4 + activeIdx * 3);
  const accent = COLORS.amber;
  return (
    <SceneLayout
      accent={accent}
      badge="04 / LIMIT THEOREMS"
      title={<>"极限定理："<span style={{ color: COLORS.amber }}>"平均磨平噪声"</span>{" "}<span style={{ color: COLORS.emerald }}>"均值趋向正态"</span></>}
      subtitle="大数定律 · 中心极限定理 · 标准误 σ/√n"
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
          title="04_limit_theorems.py"
          badge="NumPy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["1 1.0 / 10 0.316 / 100 0.1 / 1000 0.032"]}
        />
      </div>
    </SceneLayout>
  );
};
