import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_0 = cueFrame(WORDS, "普通 OLS", 150);
const CUE_1 = cueFrame(WORDS, "自相关", 370);
const CUE_2 = cueFrame(WORDS, "波动率聚集", 590);
const CUE_3 = cueFrame(WORDS, "虚高", 810);

const CARDS = [
  { title: "普通 OLS 假设", formula: "ε_t ~ i.i.d. (0, σ²)", desc: "要求残差彼此独立且波动率恒定不变" },
  { title: "时序自相关", formula: "Cov(ε_t, ε_{t-k}) ≠ 0", desc: "动量与宏观周期让相邻期残差正相关" },
  { title: "波动率聚集", formula: "Var(ε_t | F_{t-1}) 随时间剧变", desc: "危机期剧烈震荡、平静期极低波动（异方差）" },
  { title: "显著性虚高", formula: "SE_OLS 偏小 → t 值虚高", desc: "真实有效样本量缩水，伪 Alpha 误判为显著" }
];

const CARD_LINES: number[][] = [[2, 3], [4, 5], [6, 7], [8, 9]];

const CODE_LINES = [
  "from statsmodels.stats.diagnostic import acorr_ljungbox, het_arch",
  "# 提取 FF5 回归后的残差序列 resid",
  "resid = ff5.resid",
  "# 检验残差一阶自相关（Ljung-Box）",
  "lb_p = acorr_ljungbox(resid, lags=[6])['lb_pvalue'].iloc[0]",
  "# 检验波动率聚集 / ARCH 异方差效应",
  "arch_p = het_arch(resid, nlags=6)[1]",
  "print(f'Ljung-Box p={lb_p:.4f} | ARCH p={arch_p:.4f}')",
  "print(f'Naive OLS Alpha t-stat = {ff5.tvalues.const:.2f} (可能虚高!)')"
];

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  // Pick the most recently triggered cue by timestamp (safe even if cues are non-monotonic)
  let activeIdx = 0;
  let bestCue = -1;
  cueArr.forEach((c, idx) => {
    if (frame >= c && c >= bestCue) {
      bestCue = c;
      activeIdx = idx;
    }
  });
  const activeLines = CARD_LINES[activeIdx] || [9];
  // Reveal code monotonically up to the furthest triggered card's block
  const maxShownLine = cueArr.reduce((mx, c, idx) => {
    if (frame >= c || idx === activeIdx) {
      const seg = CARD_LINES[idx] || [];
      const end = seg.length > 0 ? seg[seg.length - 1] : 0;
      return Math.max(mx, end);
    }
    return mx;
  }, activeLines[activeLines.length - 1] || 9);
  const visibleLines = Math.min(9, Math.max(1, maxShownLine));
  const accent = COLORS.emerald;
  return (
    <SceneLayout
      accent={accent}
      badge="03 / OLS BIAS TRAP"
      title={<>{"OLS 陷阱："}<span style={{ color: COLORS.amber }}>{"自相关与异方差"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"让 t 值虚高"}</span></>}
      subtitle="金融收益违背 i.i.d. 假设 · 普通标准误系统性低估"
    >
      <div style={{ flex: 0.96, borderRadius: 22, background: COLORS.card, border: `1.5px solid ${COLORS.cardBorder}`, padding: "22px 24px", display: "flex", flexDirection: "column", gap: 14, boxShadow: "0 18px 48px rgba(0,0,0,0.45)" }}>
        {CARDS.map((card, idx) => {
          const cur = idx === activeIdx;
          const on = cur || frame >= cueArr[idx];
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
          title="03_ols_trap.py"
          badge="statsmodels"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Ljung-Box p=0.0082 | ARCH p=0.0015 | Naive OLS t = 2.48 (虚高!)"]}
        />
      </div>
    </SceneLayout>
  );
};
