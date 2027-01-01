import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_0 = cueFrame(WORDS, "总收益", 150);
const CUE_1 = cueFrame(WORDS, "风格暴露", 370);
const CUE_2 = cueFrame(WORDS, "风险溢价", 590);
const CUE_3 = cueFrame(WORDS, "真 Alpha", 810);

const CARDS = [
  { title: "单看总收益陷阱", formula: "高年化 ≠ 有选股力", desc: "牛市里满仓高 Beta 资产就能轻松跑赢现金" },
  { title: "隐性风格暴露", formula: "暗押大盘 / 小盘 / 价值", desc: "策略表面复杂，持仓却高度贴近公共风格" },
  { title: "公共风险溢价", formula: "β · F 可低成本复制", desc: "承担系统性风险换来的报酬，指数基金即可买到" },
  { title: "真 Alpha 定义", formula: "剥离风格后的独立超额", desc: "无法被已知因子解释的稳定选股与定价能力" }
];

const CARD_LINES: number[][] = [[2, 3], [4, 5], [6, 7], [8, 9]];

const CODE_LINES = [
  "import numpy as np, pandas as pd",
  "# 策略超额收益 vs 市场与小盘风格因子",
  "ann_ret = port_ex.mean() * 12",
  "corr_mkt = port_ex.corr(factors['Mkt-RF'])",
  "corr_smb = port_ex.corr(factors['SMB'])",
  "beta_mkt = np.cov(port_ex, factors['Mkt-RF'])[0,1] / factors['Mkt-RF'].var()",
  "style_part = beta_mkt * factors['Mkt-RF']",
  "pure_alpha = (port_ex - style_part).mean() * 12",
  "print(f'Total={ann_ret:.1%} | corr_Mkt={corr_mkt:.2f} | Alpha={pure_alpha:.1%}')"
];

export const Scene1: React.FC = () => {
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
  const accent = COLORS.cyan;
  return (
    <SceneLayout
      accent={accent}
      badge="01 / RETURN ILLUSION"
      title={<>{"总收益幻觉："}<span style={{ color: COLORS.amber }}>{"风格溢价"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"不是真 Alpha"}</span></>}
      subtitle="拆穿暗中押注大盘/小盘/价值的伪超额收益"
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
          title="01_return_illusion.py"
          badge="pandas"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Total=14.2% | corr_Mkt=0.86 | Alpha=1.1%  # 大头全是风格 β!"]}
        />
      </div>
    </SceneLayout>
  );
};
