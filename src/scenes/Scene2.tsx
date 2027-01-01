import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_0 = cueFrame(WORDS, "均方误差", 150);
const CUE_1 = cueFrame(WORDS, "异常值", 370);
const CUE_2 = cueFrame(WORDS, "RankIC", 590);
const CUE_3 = cueFrame(WORDS, "单调排序", 810);

const CARDS = [
  { title: "MSE / R² 痛点", formula: "mean((y - ŷ)²)", desc: "对幅度误差敏感，极值一拉就失真" },
  { title: "金融收益肥尾", formula: "极端暴涨/暴跌", desc: "单个异常值即可主导皮尔逊相关" },
  { title: "Spearman RankIC", formula: "corr(rank(ŷ), rank(y))", desc: "先转排名再算相关，天然抗异常值" },
  { title: "单调排序力", formula: "IC > 0.03 即有价值", desc: "精准刻画预测高低与收益先后一致性" }
];

const CODE_LINES = [
  "import numpy as np",
  "from scipy.stats import pearsonr, spearmanr",
  "score = np.array([1, 2, 3, 4, 5, 6, 7, 8], dtype=float)",
  "ret   = np.array([-2, -1, 0, 1, 2, 3, 4, 50], dtype=float)",
  "# 第 8 只资产极端暴涨 +50%，对比 Pearson 与 RankIC",
  "p_ic = pearsonr(score, ret)[0]",
  "r_ic = spearmanr(score, ret)[0]",
  "print(f'Pearson IC = {p_ic:.3f}  |  RankIC = {r_ic:.3f}')",
  "# 极端值改成 -50% 时 Pearson 崩塌，RankIC 依然稳健"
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
      badge="02 / RANK IC"
      title={<>放弃 MSE：<span style={{ color: COLORS.amber }}>用 RankIC 抗住</span>{" "}<span style={{ color: COLORS.emerald }}>极端异常值</span></>}
      subtitle="Spearman 秩相关 · 对肥尾收益更稳健"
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
          title="02_rank_ic.py"
          badge="scipy.stats"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Pearson IC = 0.659  |  RankIC = 1.000  # 排序完全一致"]}
        />
      </div>
    </SceneLayout>
  );
};
