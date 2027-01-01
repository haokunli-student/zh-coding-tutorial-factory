import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_0 = cueFrame(WORDS, "HAC", 150);
const CUE_1 = cueFrame(WORDS, "稳健标准误", 370);
const CUE_2 = cueFrame(WORDS, "滞后阶数", 590);
const CUE_3 = cueFrame(WORDS, "纯 Alpha", 810);

const CARDS = [
  { title: "HAC 核心思想", formula: "Heteroskedasticity + Autocorr", desc: "不改 α 估计值，专修被低估的系数标准误" },
  { title: "Newey-West 核权重", formula: "w_j = 1 - j / (L + 1)", desc: "对滞后 1..L 期的残差协方差按 Bartlett 核加权" },
  { title: "滞后阶数 L 选择", formula: "L ≈ 4·(T/100)^(2/9)", desc: "月频常用 3–6 期，周频常用 4–8 期" },
  { title: "纯 Alpha 验收线", formula: "t_HAC > 2.0 (严格 > 3.0)", desc: "经 HAC 修正后仍显著，才证明超额收益站得住" }
];

const CARD_LINES: number[][] = [[2, 3], [4, 5], [6, 7], [8, 9]];

const CODE_LINES = [
  "import statsmodels.api as sm",
  "# 使用 Newey-West HAC 稳健协方差矩阵重估标准误",
  "L = int(4 * (len(y_ex) / 100) ** (2 / 9))   # 经验滞后阶数",
  "ff5_hac = sm.OLS(y_ex, X_ff5).fit(",
  "    cov_type='HAC', cov_kwds={'maxlags': L}",
  ")",
  "se_ols, se_hac = ff5.bse['const'], ff5_hac.bse['const']",
  "t_ols, t_hac = ff5.tvalues['const'], ff5_hac.tvalues['const']",
  "print(f'SE: {se_ols:.4f}->{se_hac:.4f} | t: {t_ols:.2f}->{t_hac:.2f}')"
];

export const Scene4: React.FC = () => {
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
  const accent = COLORS.amber;
  return (
    <SceneLayout
      accent={accent}
      badge="04 / NEWEY-WEST HAC"
      title={<>{"稳健检验："}<span style={{ color: COLORS.amber }}>{"HAC (Newey-West)"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"验出真 Alpha"}</span></>}
      subtitle="cov_type='HAC' · 修正自相关与异方差后的真实 t-stat"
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
          title="04_hac_ttest.py"
          badge="statsmodels"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["SE: 0.0011->0.0016 | t: 2.48->1.71  # 剥离虚高后不显著!"]}
        />
      </div>
    </SceneLayout>
  );
};
