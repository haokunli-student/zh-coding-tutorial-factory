import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_0 = cueFrame(WORDS, "频繁翻多翻空", 150);
const CUE_1 = cueFrame(WORDS, "边界资产", 370);
const CUE_2 = cueFrame(WORDS, "摩擦损耗", 590);
const CUE_3 = cueFrame(WORDS, "净夏普", 810);

const CARDS = [
  { title: "打分抖动痛点", formula: "噪声导致排名乱跳", desc: "基本面未变，仅因微小波动就换仓" },
  { title: "边界资产震荡", formula: "前20%门槛反复进出", desc: "第19名与第21名来回切，贡献大量无效换手" },
  { title: "复利摩擦损耗", formula: "52周 × 高TO × 20bps", desc: "年化换手超 30 倍时，年化费用轻松破 6%" },
  { title: "实盘评估铁律", formula: "只看扣费后净夏普", desc: "毛收益再高，扛不住 10-20 bps 一律淘汰" }
];

const CARD_LINES: number[][] = [[2, 3], [4], [5, 6], [7, 8]];

const CODE_LINES = [
  "import numpy as np",
  "# 统计信号相邻两期正负号反转比例（翻多翻空频率）",
  "sign_flip = (np.sign(weights) != np.sign(weights.shift(1)))",
  "flip_rate = sign_flip.mean().mean()",
  "ann_to = turnover.mean() * 52   # 年化单边换手倍数",
  "ann_drag_20 = ann_to * 0.0020   # 20 bps 年化成本拖累",
  "print(f'Flip={flip_rate:.1%} | AnnTO={ann_to:.1f}x')",
  "print(f'20bps Ann Drag = {ann_drag_20:.2%} / yr')"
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
  const accent = COLORS.violet;
  return (
    <SceneLayout
      accent={accent}
      badge="02 / WHIPLASH DRAG"
      title={<>{"高换手病根："}<span style={{ color: COLORS.amber }}>{"频繁翻多翻空"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"吃光阿尔法"}</span></>}
      subtitle="原始横截面打分噪声大 · 边界资产反复进出"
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
          title="02_whiplash_drag.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Flip=38.4% | AnnTO=34.2x | 20bps Ann Drag = 6.84% / yr"]}
        />
      </div>
    </SceneLayout>
  );
};
