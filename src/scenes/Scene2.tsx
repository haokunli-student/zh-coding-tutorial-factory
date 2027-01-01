import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_0 = cueFrame(WORDS, "滚动历史窗", 150);
const CUE_1 = cueFrame(WORDS, "隔离窗", 370);
const CUE_2 = cueFrame(WORDS, "联动结构", 590);
const CUE_3 = cueFrame(WORDS, "样本外", 810);

const CARDS = [
  { title: "滚动历史窗", formula: "[t-W-E, t-E)", desc: "每期只用严格过去的 W 期收益估计载荷 B̂" },
  { title: "边界隔离窗", formula: "留白 E 期冷却带", desc: "切断边界相邻期收益重叠与波动率惯性" },
  { title: "严防联动泄露", formula: "禁止全样本估 B", desc: "未来市场相关性绝不可提前混入当期中性化" },
  { title: "样本外执行", formula: "B̂_{hist} → w_neut(t)", desc: "用历史估计矩阵中性化当期权重，回测才可信" }
];

const CARD_LINES: number[][] = [[2, 3, 4], [5, 6], [7], [8, 9]];

const CODE_LINES = [
  "import numpy as np",
  "def rolling_beta_neutralize(ret_panel, fac_panel, w_raw, t, win=36, emb=1):",
  "    # 严格过去历史窗 [t-win-emb, t-emb)，中间留出 emb 期隔离窗",
  "    end = t - emb",
  "    start = end - win",
  "    R_hist = ret_panel[start:end]     # (win, N) 历史资产收益",
  "    F_hist = fac_panel[start:end]     # (win, K) 历史因子收益",
  "    B_hat = np.linalg.lstsq(F_hist, R_hist, rcond=None)[0].T  # (N, K)",
  "    return neutralize_weights(w_raw[t], B_hat)   # 样本外中性化"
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
      badge="02 / ROLLING BETA"
      title={<>{"滚动估计："}<span style={{ color: COLORS.amber }}>{"历史窗 + 隔离窗"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"严防联动泄露"}</span></>}
      subtitle="Train(W) + Embargo(E) → Test(t) · 严格样本外估计 B̂"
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
          title="02_rolling_beta.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["t=60 | Fit B_hat on [23..58] | Embargo=[59] | Apply on t=60 ✓"]}
        />
      </div>
    </SceneLayout>
  );
};
