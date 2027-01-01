import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_0 = cueFrame(WORDS, "中心极限定理", 150);
const CUE_1 = cueFrame(WORDS, "样本均值", 370);
const CUE_2 = cueFrame(WORDS, "标准误", 590);
const CUE_3 = cueFrame(WORDS, "根号 n", 810);

const CARDS = [
  { title: "原分布", formula: "指数分布 μ=σ=1", desc: "故意选右偏分布" },
  { title: "重复抽样", formula: "每组 n 个，重复 2 万次", desc: "得到均值的分布" },
  { title: "标准误", formula: "SE = σ/√n", desc: "n=30 时约 0.183" },
  { title: "形状变化", formula: "右偏 → 钟形", desc: "n 越大越接近正态" }
];

const CODE_LINES = [
  "import numpy as np",
  "rng = np.random.default_rng(0)",
  "for n in [1, 5, 30, 100]:  # 样本量",
  "    m = rng.exponential(1, (20000, n))",
  "    means = m.mean(axis=1)  # 样本均值",
  "    se = means.std()  # 模拟标准误",
  "    theory = 1 / np.sqrt(n)  # 理论值",
  "    print(n, round(se, 4), round(theory, 4))",
  "# n 越大，均值分布越窄、越像正态"
];

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(9, 4 + activeIdx * 3);
  const accent = COLORS.violet;
  return (
    <SceneLayout
      accent={accent}
      badge="02 / CLT LAB"
      title={<>{"CLT 验证："}<span style={{ color: COLORS.amber }}>{"均值越抽越稳"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"标准误对数值"}</span></>}
      subtitle="指数分布抽样 · 样本均值 · 标准误 1/√n"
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
          title="02_clt.py"
          badge="numpy simulation"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["n=30 模拟0.1835 理论0.1826；n=100 模拟0.0999 理论0.1"]}
        />
      </div>
    </SceneLayout>
  );
};
