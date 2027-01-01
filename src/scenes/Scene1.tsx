import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_0 = cueFrame(WORDS, "协方差", 150);
const CUE_1 = cueFrame(WORDS, "皮尔逊相关系数", 370);
const CUE_2 = cueFrame(WORDS, "去量纲", 590);
const CUE_3 = cueFrame(WORDS, "斯皮尔曼秩相关", 810);

const CARDS = [
  { title: "协方差", formula: "Cov(X,Y)=E[(X-EX)(Y-EY)]", desc: "正同向、负反向，带量纲" },
  { title: "皮尔逊相关", formula: "ρ=Cov(X,Y)/(σX·σY)∈[-1,1]", desc: "去量纲，只测线性强弱" },
  { title: "斯皮尔曼秩相关", formula: "先排名次再算皮尔逊", desc: "测单调关系，抗异常值" },
  { title: "选用原则", formula: "线性用 ρ，单调或有异常用秩相关", desc: "先画散点图再选指标" }
];

const CODE_LINES = [
  "import numpy as np",
  "from scipy import stats",
  "x = np.array([1., 2, 3, 4, 5])",
  "y = np.array([2., 4, 5, 4, 5])",
  "cov = np.cov(x, y, ddof=0)  # 协方差矩阵",
  "rho = np.corrcoef(x, y)[0, 1]  # 皮尔逊",
  "rho_s = stats.spearmanr(x, y).statistic",
  "print(cov[0, 1], rho, rho_s)  # 输出三量"
];

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(8, 4 + activeIdx * 3);
  const accent = COLORS.cyan;
  return (
    <SceneLayout
      accent={accent}
      badge="01 / COVARIANCE"
      title={<>"协方差与相关："<span style={{ color: COLORS.amber }}>"方向看协方差"</span>{" "}<span style={{ color: COLORS.emerald }}>"强弱看相关系数"</span></>}
      subtitle="Cov(X,Y) · Pearson ρ · Spearman 秩相关"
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
          title="01_cov_corr.py"
          badge="numpy / scipy.stats"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["0.8 0.7746 0.7379  # 协方差、皮尔逊、斯皮尔曼"]}
        />
      </div>
    </SceneLayout>
  );
};
