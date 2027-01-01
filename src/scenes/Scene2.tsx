import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_0 = cueFrame(WORDS, "不相关", 150);
const CUE_1 = cueFrame(WORDS, "相互独立", 370);
const CUE_2 = cueFrame(WORDS, "Y 等于 X 的平方", 590);
const CUE_3 = cueFrame(WORDS, "非线性依赖", 810);

const CARDS = [
  { title: "不相关", formula: "Cov(X,Y)=0 ⇔ ρ=0", desc: "只说明没有线性关系" },
  { title: "相互独立", formula: "P(X∈A,Y∈B)=P(X∈A)P(Y∈B)", desc: "任何事件下互不影响" },
  { title: "经典反例", formula: "X 对称，Y=X²", desc: "ρ=0 却由 X 完全决定 Y" },
  { title: "蕴含方向", formula: "独立 ⇒ 不相关，反之不然", desc: "筛选特征别只看相关系数" }
];

const CODE_LINES = [
  "import numpy as np",
  "rng = np.random.default_rng(0)",
  "x = rng.normal(size=200_000)  # 对称分布",
  "y = x ** 2  # Y 等于 X 的平方",
  "rho = np.corrcoef(x, y)[0, 1]",
  "print(f\"rho={rho:.3f}\")  # 接近零",
  "print(f\"E[Y]={y.mean():.3f}\")  # 约等于一",
  "print(np.corrcoef(abs(x), y)[0, 1])",
  "# 知道 x 即定死 y：并不独立"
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
      badge="02 / INDEPENDENCE"
      title={<>"不相关 ≠ 独立："<span style={{ color: COLORS.amber }}>"零相关只排除线性"</span>{" "}<span style={{ color: COLORS.emerald }}>"独立排除一切依赖"</span></>}
      subtitle="ρ=0 · 相互独立 · Y=X² 反例"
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
          title="02_uncorr_vs_indep.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["rho=-0.002，E[Y]=1.002，|X| 与 Y 强相关"]}
        />
      </div>
    </SceneLayout>
  );
};
