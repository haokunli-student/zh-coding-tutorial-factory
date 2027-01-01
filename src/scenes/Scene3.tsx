import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_0 = cueFrame(WORDS, "异构模型", 150);
const CUE_1 = cueFrame(WORDS, "打分尺度", 370);
const CUE_2 = cueFrame(WORDS, "分布形态", 590);
const CUE_3 = cueFrame(WORDS, "主导", 810);

const CARDS = [
  { title: "异构输出错配", formula: "std(ŷ_tree) >> std(ŷ_ridge)", desc: "不同模型的预测值量纲与波动幅度天差地别" },
  { title: "分布形态迥异", formula: "连续平滑 vs 阶梯肥尾", desc: "线性输出平滑对称，树模型输出易出尖峰" },
  { title: "隐性权重失衡", formula: "名义 50/50 实为 90/10", desc: "大尺度模型彻底主导结果，强基线被吞并" },
  { title: "直接加权后果", formula: "方差未降反升", desc: "丧失异构互补价值，集成效果不如单模" }
];

const CODE_LINES = [
  "import numpy as np",
  "# 模拟同一期横截面上 Ridge 与 Tree 的原始输出",
  "std_r = pred_ridge.std()   # 例: 0.0021 (紧凑平滑)",
  "std_t = pred_lgb.std()     # 例: 0.0185 (跨度大 9 倍)",
  "raw_avg = 0.5 * pred_ridge + 0.5 * pred_lgb",
  "# 检查融合结果与各单模的相关性",
  "c_r = np.corrcoef(raw_avg, pred_ridge)[0, 1]",
  "c_t = np.corrcoef(raw_avg, pred_lgb)[0, 1]",
  "print(f'corr(raw, Ridge)={c_r:.2f} | corr(raw, LGBM)={c_t:.2f}')"
];

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(9, 4 + activeIdx * 3);
  const accent = COLORS.emerald;
  return (
    <SceneLayout
      accent={accent}
      badge="03 / SCALE TRAP"
      title={<>直接加权坑：<span style={{ color: COLORS.amber }}>尺度差异大</span>{" "}<span style={{ color: COLORS.emerald }}>分布被吞并</span></>}
      subtitle="异构模型输出量纲不同 · 简单平均失效"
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
          title="03_scale_mismatch.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["corr(raw, Ridge)=0.31 | corr(raw, LGBM)=0.99  # 基线被吞并!"]}
        />
      </div>
    </SceneLayout>
  );
};
