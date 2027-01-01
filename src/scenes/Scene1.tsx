import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_0 = cueFrame(WORDS, "单边换手率", 150);
const CUE_1 = cueFrame(WORDS, "基点", 370);
const CUE_2 = cueFrame(WORDS, "纸面收益", 590);
const CUE_3 = cueFrame(WORDS, "转负", 810);

const CARDS = [
  { title: "单边换手率", formula: "TO = 0.5 × Σ|w_t - w_{t-1}|", desc: "刻画每期调仓买卖的组合权重总变动" },
  { title: "基点费率 bps", formula: "1 bps = 0.01% = 1e-4", desc: "涵盖佣金、印花税、买卖价差与冲击成本" },
  { title: "摩擦损耗公式", formula: "net_t = gross_t - TO_t × c", desc: "高换手叠加双边费率会持续侵蚀净值" },
  { title: "多费率压力测试", formula: "0 / 10 / 20 bps", desc: "0 bps 亮眼的策略在 20 bps 下常直接转负" }
];

const CARD_LINES: number[][] = [[2, 3], [4, 5], [6], [7, 8]];

const CODE_LINES = [
  "import pandas as pd",
  "# weights: 行=日期, 列=资产权重 (如多空各占 0.5)",
  "turnover = 0.5 * weights.diff().abs().sum(axis=1).fillna(0)",
  "for bps in [0, 10, 20]:   # 0 / 10 / 20 bps 压力测试",
  "    cost = turnover * (bps * 1e-4)",
  "    net_ret = gross_ret - cost",
  "    sharpe = (net_ret.mean() / net_ret.std()) * (52 ** 0.5)",
  "    print(f'{bps:2d} bps | TO={turnover.mean():.2f} | SR={sharpe:.2f}')"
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
  const activeLines = CARD_LINES[activeIdx] || [8];
  // Reveal code monotonically up to the furthest triggered card's block
  const maxShownLine = cueArr.reduce((mx, c, idx) => {
    if (frame >= c || idx === activeIdx) {
      const seg = CARD_LINES[idx] || [];
      const end = seg.length > 0 ? seg[seg.length - 1] : 0;
      return Math.max(mx, end);
    }
    return mx;
  }, activeLines[activeLines.length - 1] || 8);
  const visibleLines = Math.min(8, Math.max(1, maxShownLine));
  const accent = COLORS.cyan;
  return (
    <SceneLayout
      accent={accent}
      badge="01 / TURNOVER & BPS"
      title={<>{"纸面幻觉："}<span style={{ color: COLORS.amber }}>{"单边换手率与"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"bps 交易成本"}</span></>}
      subtitle="TO_t = 0.5 × Σ|w_t - w_{t-1}| · 1 bps = 0.01%"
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
          title="01_turnover_cost.py"
          badge="pandas"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={[" 0 bps | SR=1.65  ->  10 bps | SR=0.42  ->  20 bps | SR=-0.81"]}
        />
      </div>
    </SceneLayout>
  );
};
