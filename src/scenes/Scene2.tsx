import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_0 = cueFrame(WORDS, "CAPM", 150);
const CUE_1 = cueFrame(WORDS, "五因子", 370);
const CUE_2 = cueFrame(WORDS, "盈利能力", 590);
const CUE_3 = cueFrame(WORDS, "残差超额收益", 810);

const CARDS = [
  { title: "单因子 CAPM", formula: "r - r_f = α + β·(Mkt-RF)", desc: "只剥离大盘系统性风险，遗漏风格差异" },
  { title: "规模与价值 (FF3)", formula: "SMB (小盘) + HML (价值)", desc: "补齐小市值溢价与低估值风格暴露" },
  { title: "盈利与投资 (FF5)", formula: "RMW (盈利) + CMA (保守投资)", desc: "剥离高质量盈利能力与资本开支风格" },
  { title: "残差超额收益", formula: "截距项 α = 纯净超额", desc: "总收益 = 风格暴露 β·F + 剥离后的纯 α" }
];

const CARD_LINES: number[][] = [[2, 3], [4, 5], [6, 7], [8, 9]];

const CODE_LINES = [
  "import statsmodels.api as sm",
  "# 1) 单因子 CAPM 回归",
  "capm = sm.OLS(y_ex, sm.add_constant(ff[['Mkt-RF']])).fit()",
  "# 2) 扩展至 Fama-French 五因子归因",
  "cols = ['Mkt-RF', 'SMB', 'HML', 'RMW', 'CMA']",
  "X_ff5 = sm.add_constant(ff[cols])",
  "ff5 = sm.OLS(y_ex, X_ff5).fit()",
  "alpha_ann = ff5.params['const'] * 12",
  "print(f'CAPM α={capm.params.const*12:.2%} -> FF5 α={alpha_ann:.2%} | R²={ff5.rsquared:.2f}')"
];

export const Scene2: React.FC = () => {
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
  const accent = COLORS.violet;
  return (
    <SceneLayout
      accent={accent}
      badge="02 / CAPM TO FF5"
      title={<>{"收益拆解："}<span style={{ color: COLORS.amber }}>{"CAPM 扩展到"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"Fama-French 五因子"}</span></>}
      subtitle="r_t - r_f = α + β·F_t + ε_t · 系统剥离五大公共风格"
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
          title="02_ff5_decomp.py"
          badge="statsmodels"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["CAPM α=6.40% -> FF5 α=2.15% | R²=0.82  # 4.25% 被五因子解释"]}
        />
      </div>
    </SceneLayout>
  );
};
