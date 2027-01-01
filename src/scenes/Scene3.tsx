import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_0 = cueFrame(WORDS, "样本均值", 150);
const CUE_1 = cueFrame(WORDS, "贝塞尔校正", 370);
const CUE_2 = cueFrame(WORDS, "自由度", 590);
const CUE_3 = cueFrame(WORDS, "偏度峰度", 810);

const CARDS = [
  { title: "样本均值", formula: "x̄=(1/n)Σxᵢ", desc: "估计总体期望 E[X]" },
  { title: "样本方差", formula: "s²=Σ(xᵢ-x̄)²/(n-1)", desc: "贝塞尔校正，纠正低估" },
  { title: "自由度", formula: "df=n-1", desc: "均值定下后少一个自由量" },
  { title: "偏度峰度", formula: "skew / kurtosis", desc: "看尾巴方向与厚薄" }
];

const CODE_LINES = [
  "import numpy as np",
  "from scipy import stats",
  "x = np.array([2., 4, 4, 4, 5, 5, 7, 9])",
  "print(x.mean())  # 样本均值5",
  "print(x.var(ddof=1))  # n-1校正",
  "print(x.var(ddof=0))  # 未校正偏小",
  "print(stats.skew(x))  # 偏度",
  "print(stats.kurtosis(x))  # 超额峰度"
];

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(8, 4 + activeIdx * 3);
  const accent = COLORS.emerald;
  return (
    <SceneLayout
      accent={accent}
      badge="03 / SAMPLE"
      title={<>"样本估计："<span style={{ color: COLORS.amber }}>"为什么除以"</span>{" "}<span style={{ color: COLORS.emerald }}>"n 减一"</span></>}
      subtitle="样本均值 · 贝塞尔校正 · 偏度峰度"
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
          title="03_sample_stats.py"
          badge="scipy.stats"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["5.0 / 4.571 / 4.0 / 0.656 / -0.218"]}
        />
      </div>
    </SceneLayout>
  );
};
