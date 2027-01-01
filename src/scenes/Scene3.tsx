import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_0 = cueFrame(WORDS, "原假设", 150);
const CUE_1 = cueFrame(WORDS, "t 统计量", 370);
const CUE_2 = cueFrame(WORDS, "p 值", 590);
const CUE_3 = cueFrame(WORDS, "置信区间", 810);

const CARDS = [
  { title: "H0 / H1", formula: "无差别 vs 有差别", desc: "先假设无，再看证据" },
  { title: "t 统计量", formula: "t = 估计值 / 标准误", desc: "信号是噪声的几倍" },
  { title: "p 值", formula: "P(更极端 | H0 为真)", desc: "不是 H0 为真的概率" },
  { title: "两类错误", formula: "一类误拒 · 二类漏检", desc: "α 与功效此消彼长" }
];

const CODE_LINES = [
  "import numpy as np",
  "from scipy import stats",
  "np.random.seed(0)",
  "a = np.random.randn(50) + 0.4  # 处理组",
  "b = np.random.randn(50)  # 对照组",
  "t, p = stats.ttest_ind(a, b)  # 双样本 t 检验",
  "print(f't={t:.2f}, p={p:.4f}')",
  "se = a.std(ddof=1) / np.sqrt(len(a))  # 标准误",
  "ci = stats.t.interval(0.95, 49, a.mean(), se)",
  "print('95% CI:', np.round(ci, 3))"
];

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(10, 4 + activeIdx * 3);
  const accent = COLORS.emerald;
  return (
    <SceneLayout
      accent={accent}
      badge="03 / HYPOTHESIS TEST"
      title={<>{"假设检验："}<span style={{ color: COLORS.amber }}>{"p 值到底"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"在说什么"}</span></>}
      subtitle="H0/H1 · t 统计量 · 置信区间"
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
          title="03_ttest.py"
          badge="scipy.stats"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["t=2.77, p=0.0068  95% CI: [0.217 0.864]"]}
        />
      </div>
    </SceneLayout>
  );
};
