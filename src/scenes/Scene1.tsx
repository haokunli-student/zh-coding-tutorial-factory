import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_0 = cueFrame(WORDS, "t 减二滞后", 150);
const CUE_1 = cueFrame(WORDS, "短期反转", 370);
const CUE_2 = cueFrame(WORDS, "公开落地", 590);
const CUE_3 = cueFrame(WORDS, "未来函数", 810);

const CARDS = [
  { title: "t-2 滞后 (skip-1)", formula: "sig_t = factor_{t-2}", desc: "月频动量与因子研究中主动跳过最近 1 期" },
  { title: "避开短期反转", formula: "Mom(12-1) 更纯净", desc: "最近 1 个月常有微结构反转噪声污染信号" },
  { title: "确保公开落地", formula: "财报披露存在时滞", desc: "多留 1 期缓冲确保调仓日数据已全公开" },
  { title: "杜绝未来函数", formula: "因果对齐硬红线", desc: "切勿把尚未公告的财报提前喂进当期选股" }
];

const CARD_LINES: number[][] = [[2, 3], [4, 5], [6, 7], [8, 9]];

const CODE_LINES = [
  "import pandas as pd",
  "# 月频动量 skip-1：跳过最近 1 个月，用 t-12 到 t-2 累计收益",
  "mom_12_1 = df.groupby('asset')['close'].transform(",
  "    lambda s: s.shift(2) / s.shift(12) - 1.0",
  ")",
  "# 基本面/因子统一施加 t-2 滞后，确保调仓时点已公开落地",
  "df['factor_lag2'] = df.groupby('asset')['raw_factor'].shift(2)",
  "# 严格因果：用 t-2 信号去预测 t 期真实持有收益",
  "ic = df.groupby('date').apply(lambda g: g['factor_lag2'].corr(g['ret_t'], 'spearman'))"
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
      badge="01 / STRICT LAG t-2"
      title={<>{"严格滞后："}<span style={{ color: COLORS.amber }}>{"为什么用 t-2"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"而不是 t-1"}</span></>}
      subtitle="skip-1 避短期反转噪声 · 确保基本面数据公开落地"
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
          title="01_lag_t2.py"
          badge="pandas"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Skip-1 Mom RankIC: 0.024 -> 0.039 (+62%) | 零财报未来函数 ✓"]}
        />
      </div>
    </SceneLayout>
  );
};
