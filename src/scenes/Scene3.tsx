import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_0 = cueFrame(WORDS, "ICIR", 150);
const CUE_1 = cueFrame(WORDS, "稳定性", 370);
const CUE_2 = cueFrame(WORDS, "标准差", 590);
const CUE_3 = cueFrame(WORDS, "胜率", 810);

const CARDS = [
  { title: "单看均值陷阱", formula: "大起大落难实盘", desc: "+0.20 与 -0.18 交替，均值正但回撤惨" },
  { title: "信息比率 ICIR", formula: "Mean(IC) / Std(IC)", desc: "每单位 IC 波动换来的平均预测力" },
  { title: "显著性 t 值", formula: "t = ICIR × √T", desc: "期数 T 足够且 t > 2 才难归因于运气" },
  { title: "正 IC 胜率", formula: "P(IC_t > 0)", desc: "长期稳定 > 55%，穿越牛熊更可靠" }
];

const CODE_LINES = [
  "import numpy as np, pandas as pd",
  "def eval_ic_series(ic: pd.Series):",
  "    mean_ic = ic.mean()",
  "    std_ic  = ic.std(ddof=1)",
  "    icir    = mean_ic / std_ic",
  "    t_stat  = icir * np.sqrt(len(ic))",
  "    win_pct = (ic > 0).mean()",
  "    return mean_ic, icir, t_stat, win_pct",
  "m, ir, t, w = eval_ic_series(weekly_rank_ic)",
  "print(f'IC={m:.4f} ICIR={ir:.2f} t={t:.2f} Win={w:.1%}')"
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
      badge="03 / ICIR"
      title={<>预测稳定性：<span style={{ color: COLORS.amber }}>ICIR 与</span>{" "}<span style={{ color: COLORS.emerald }}>正 IC 胜率</span></>}
      subtitle="ICIR = Mean(IC) / Std(IC) · 筛掉靠运气的伪信号"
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
          title="03_icir.py"
          badge="pandas"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["IC=0.0380 ICIR=0.45 t=4.59 Win=63.5%  # 稳定有效信号"]}
        />
      </div>
    </SceneLayout>
  );
};
