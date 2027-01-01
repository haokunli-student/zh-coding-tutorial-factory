import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_0 = cueFrame(WORDS, "防泄露红线", 150);
const CUE_1 = cueFrame(WORDS, "严格滞后", 370);
const CUE_2 = cueFrame(WORDS, "隔离期", 590);
const CUE_3 = cueFrame(WORDS, "事后躲坑", 810);

const CARDS = [
  { title: "防泄露红线", formula: "因果时间对齐", desc: "绝不能用包含当期收益的波动率决定当期仓位" },
  { title: "严格滞后估计", formula: "sigma_hat.shift(1)", desc: "只允许用调仓点前已收盘的历史收益算波动" },
  { title: "隔离期缓冲", formula: "shift(1 + embargo)", desc: "估计窗与执行日留白，隔断隔夜跳空与滑点" },
  { title: "杜绝事后躲坑", formula: "识破虚假低回撤", desc: "未滞后会偷看暴跌提前空仓，回测彻底失真" }
];

const CARD_LINES: number[][] = [[2, 3], [4, 5, 6], [6, 7], [8, 9]];

const CODE_LINES = [
  "import numpy as np",
  "# ❌ 致命错误：直接用当期波动率缩放 -> 偷看当期暴跌！",
  "lev_leak = sigma_target / sigma_hat",
  "# ✅ 严格滞后：至少 shift(1)，稳健研究加隔离期 emb",
  "embargo = 1",
  "sigma_lag = sigma_hat.shift(1 + embargo)",
  "lev_causal = (sigma_target / sigma_lag).clip(0.2, 2.0)",
  "ret_causal = lev_causal * port_ret",
  "print(f'Leak MDD={mdd_leak:.1%} vs Causal MDD={mdd_causal:.1%}')"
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
      badge="02 / NO LOOKAHEAD"
      title={<>{"防泄露红线："}<span style={{ color: COLORS.amber }}>{"已实现波动率"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"必须严格滞后"}</span></>}
      subtitle="σ̂_lag = σ̂.shift(1 + embargo) · 严禁事后躲坑"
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
          title="02_causal_vol.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Leak MDD=-6.2% vs Causal MDD=-13.8%  # 漏滞后必造假象!"]}
        />
      </div>
    </SceneLayout>
  );
};
