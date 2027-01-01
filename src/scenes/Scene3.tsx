import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_0 = cueFrame(WORDS, "单样本 t 检验", 150);
const CUE_1 = cueFrame(WORDS, "p 值", 370);
const CUE_2 = cueFrame(WORDS, "置信区间", 590);
const CUE_3 = cueFrame(WORDS, "标准误", 810);

const CARDS = [
  { title: "单样本 t 检验", formula: "stats.ttest_1samp", desc: "样本均值对比标称值" },
  { title: "p 值", formula: "原假设下更极端的概率", desc: "不是原假设为真的概率" },
  { title: "标准误", formula: "s / 根号 n", desc: "均值估计的波动尺度" },
  { title: "置信区间", formula: "均值 ± t临界值×标准误", desc: "均值的合理范围" }
];

const CODE_LINES = [
  "import numpy as np  # 导入 NumPy",
  "from scipy import stats  # 导入统计模块",
  "rng = np.random.default_rng(0)  # 固定种子",
  "sample = rng.normal(10.4, 2, size=30)  # 样本",
  "t, p = stats.ttest_1samp(sample, 10)  # t检验",
  "mean = sample.mean()  # 样本均值",
  "se = sample.std(ddof=1) / np.sqrt(30)  # 标准误",
  "lo, hi = stats.t.interval(0.95, 29, mean, se)",
  "print(f\"t={t:.2f} p={p:.3f}\")  # t值与p值",
  "print(f\"95%CI=({lo:.2f}, {hi:.2f})\")  # 区间"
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
      badge="03 / T-TEST & CI"
      title={<>{"t 检验实操："}<span style={{ color: COLORS.amber }}>{"p 值怎么读"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"置信区间怎么算"}</span></>}
      subtitle="ttest_1samp · 标准误 · 95% 置信区间"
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
          title="03_ttest_ci.py"
          badge="scipy.stats"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["打印 t、p 值与 95% 置信区间"]}
        />
      </div>
    </SceneLayout>
  );
};
