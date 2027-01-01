import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_0 = cueFrame(WORDS, "无约束缩放", 150);
const CUE_1 = cueFrame(WORDS, "排序完全没变", 370);
const CUE_2 = cueFrame(WORDS, "换手率", 590);
const CUE_3 = cueFrame(WORDS, "摩擦损耗", 810);

const CARDS = [
  { title: "无约束缩放痛点", formula: "Naive Vol-Targeting", desc: "每期按最新波动率估计无条件全盘重写杠杆" },
  { title: "排序未变仍调仓", formula: "全组合同比例加减", desc: "资产排序完全没变，但杠杆天天微调逼出交易" },
  { title: "换手率暴增", formula: "AnnTO 翻倍甚至数倍", desc: "高频小幅加减仓把单边换手推向极高水平" },
  { title: "费率反噬净夏普", formula: "10–20 bps 吞噬红利", desc: "真实摩擦损耗超过稳波动好处，扣费后更差" }
];

const CARD_LINES: number[][] = [[2, 3], [4, 5], [6, 7], [8, 9]];

const CODE_LINES = [
  "import numpy as np",
  "# 即使底层权重 w_neut 纹丝不动，杠杆抖动也会制造大量换手",
  "w_naive = w_neut.mul(lev_causal, axis=0)",
  "to_base  = 0.5 * w_neut.diff().abs().sum(axis=1).mean() * 252",
  "to_naive = 0.5 * w_naive.diff().abs().sum(axis=1).mean() * 252",
  "# 20 bps 下比较无约束缩放前后的净夏普",
  "sr_base  = net_sharpe(w_neut,  ret_panel, bps=20)",
  "sr_naive = net_sharpe(w_naive, ret_panel, bps=20)",
  "print(f'AnnTO: {to_base:.1f}x->{to_naive:.1f}x | 20bps SR: {sr_base:.2f}->{sr_naive:.2f}')"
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
      badge="03 / COST TRAP"
      title={<>{"无约束缩放坑："}<span style={{ color: COLORS.amber }}>{"排序没变"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"换手却爆表"}</span></>}
      subtitle="Naive Vol-Targeting · 高频调杠杆在 10–20 bps 下反亏"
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
          title="03_naive_cost_trap.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["AnnTO: 6.4x->19.8x | 20bps SR: 0.94->0.51  # 换手反噬净夏普!"]}
        />
      </div>
    </SceneLayout>
  );
};
