import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_0 = cueFrame(WORDS, "排名集成", 150);
const CUE_1 = cueFrame(WORDS, "百分位排名", 370);
const CUE_2 = cueFrame(WORDS, "统一尺度", 590);
const CUE_3 = cueFrame(WORDS, "泛化能力", 810);

const CARDS = [
  { title: "横截面转排名", formula: "rank(pct=True) ∈ (0, 1]", desc: "每期各自映射到均匀分布，天然去量纲" },
  { title: "真正统一尺度", formula: "等方差、抗极端值", desc: "线性与树模型站在完全平等的起跑线上" },
  { title: "误差抵消机制", formula: "Var(avg) < mean(Var)", desc: "异构模型预测误差低相关，平均后方差骤降" },
  { title: "泛化能力跃升", formula: "ICIR 与多空夏普双升", desc: "兼顾线性稳健底盘与树模型非线性超额" }
];

const CODE_LINES = [
  "import pandas as pd",
  "models = ['pred_ridge', 'pred_lgb', 'pred_xgb']",
  "# 1) 在每个横截面(date)内将各模型打分转为 0~1 百分位排名",
  "rank_df = pd.DataFrame({",
  "    m: df.groupby('date')[m].rank(pct=True) for m in models",
  "})",
  "# 2) 统一尺度后再做等权（或验证集稳健加权）平均",
  "df['ens_score'] = rank_df.mean(axis=1)",
  "print('Ensemble ICIR:', round(calc_icir(df, 'ens_score'), 2))"
];

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(9, 4 + activeIdx * 3);
  const accent = COLORS.amber;
  return (
    <SceneLayout
      accent={accent}
      badge="04 / RANK AVERAGING"
      title={<>排名集成：<span style={{ color: COLORS.amber }}>横截面百分位</span>{" "}<span style={{ color: COLORS.emerald }}>等尺融合</span></>}
      subtitle="groupby('date').rank(pct=True) · 降方差提泛化"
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
          title="04_rank_averaging.py"
          badge="pandas"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Ensemble ICIR: 0.54  # 高于任意单模 (Ridge 0.42 / LGBM 0.38)"]}
        />
      </div>
    </SceneLayout>
  );
};
